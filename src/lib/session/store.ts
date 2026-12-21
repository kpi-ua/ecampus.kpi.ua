import 'server-only';
import { DynamoDBClient, TransactionCanceledException } from '@aws-sdk/client-dynamodb';
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  QueryCommand,
  TransactWriteCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { createHash, randomBytes, randomUUID } from 'node:crypto';

import { Session, SessionAccount, SessionClient, SessionMethod } from '@/types/models/session';

import {
  SESSION_ABSOLUTE_SECONDS,
  SESSION_CACHE_MILLISECONDS,
  SESSION_IDLE_SECONDS,
  SESSION_TOUCH_INTERVAL_SECONDS,
} from './constants';

// Item layout shared with mobile-api (KBX-1789): SESSION#<hash>/SESSION holds the session, ACCOUNT#<id>/SESSION#<hash>
// indexes it by every account it holds, so all sessions of an account can be ended without a scan.
const SESSION_SORT_KEY = 'SESSION';
const sessionKey = (hash: string) => ({ pk: `SESSION#${hash}`, sk: SESSION_SORT_KEY });
const accountIndexKey = (accountId: number, hash: string) => ({ pk: `ACCOUNT#${accountId}`, sk: `SESSION#${hash}` });

interface SessionItem {
  pk: string;
  sk: string;
  public_id: string;
  person?: string;
  accounts: SessionAccount[];
  active_account: number;
  actor?: SessionAccount;
  method: SessionMethod;
  created_at: number;
  last_seen_at: number;
  expires_at: number;
  client: SessionClient;
}

let documentClient: DynamoDBDocumentClient | undefined;

// Credentials come from the default provider chain: the ECS task role in the cluster, a profile in development.
const getClient = () => {
  documentClient ??= DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.AWS_REGION }), {
    marshallOptions: { removeUndefinedValues: true },
  });

  return documentClient;
};

const getTableName = () => {
  const table = process.env.SESSION_TABLE;

  if (!table) {
    throw new Error('SESSION_TABLE is not configured.');
  }

  return table;
};

const now = () => Math.floor(Date.now() / 1000);

const getExpiresAt = (createdAt: number, lastSeenAt: number) =>
  Math.min(createdAt + SESSION_ABSOLUTE_SECONDS, lastSeenAt + SESSION_IDLE_SECONDS);

export const createSessionSecret = () => randomBytes(32).toString('base64url');

export const hashSessionSecret = (secret: string) => createHash('sha256').update(secret).digest('hex');

const toSession = (hash: string, item: SessionItem): Session => ({
  hash,
  publicId: item.public_id,
  person: item.person,
  accounts: item.accounts,
  activeAccountId: item.active_account,
  actor: item.actor,
  method: item.method,
  createdAt: item.created_at,
  lastSeenAt: item.last_seen_at,
  expiresAt: item.expires_at,
  client: item.client ?? {},
});

const cache = new Map<string, { session: Session; cachedAt: number }>();

const cacheSession = (session: Session) => {
  cache.set(session.hash, { session, cachedAt: Date.now() });

  if (cache.size > 10_000) {
    const [oldest] = cache.keys();
    cache.delete(oldest);
  }
};

const forget = (hash: string) => cache.delete(hash);

export interface NewSession {
  accounts: SessionAccount[];
  activeAccountId: number;
  actor?: SessionAccount;
  method: SessionMethod;
  person?: string;
  client: SessionClient;
}

/**
 * Stores a new session and returns the secret for the cookie, which is not stored anywhere.
 */
export const createSession = async (data: NewSession) => {
  const secret = createSessionSecret();
  const hash = hashSessionSecret(secret);
  const createdAt = now();
  const expiresAt = getExpiresAt(createdAt, createdAt);
  const item: SessionItem = {
    ...sessionKey(hash),
    public_id: randomUUID(),
    person: data.person,
    accounts: data.accounts,
    active_account: data.activeAccountId,
    actor: data.actor,
    method: data.method,
    created_at: createdAt,
    last_seen_at: createdAt,
    expires_at: expiresAt,
    client: data.client,
  };

  await getClient().send(
    new TransactWriteCommand({
      TransactItems: [
        { Put: { TableName: getTableName(), Item: item } },
        ...data.accounts.map((account) => ({
          Put: { TableName: getTableName(), Item: { ...accountIndexKey(account.id, hash), expires_at: expiresAt } },
        })),
      ],
    }),
  );

  const session = toSession(hash, item);
  cacheSession(session);

  return { secret, session };
};

const readSession = async (hash: string) => {
  const cached = cache.get(hash);

  if (cached && Date.now() - cached.cachedAt < SESSION_CACHE_MILLISECONDS) {
    return cached.session;
  }

  const { Item } = await getClient().send(new GetCommand({ TableName: getTableName(), Key: sessionKey(hash) }));

  if (!Item) {
    forget(hash);
    return null;
  }

  const session = toSession(hash, Item as SessionItem);
  cacheSession(session);

  return session;
};

// Extends the idle lifetime. The condition keeps a session deleted meanwhile from coming back as a bare item.
const touchSession = async (session: Session): Promise<Session | null> => {
  const lastSeenAt = now();
  const expiresAt = getExpiresAt(session.createdAt, lastSeenAt);
  const condition = 'attribute_exists(pk)';

  try {
    await getClient().send(
      new TransactWriteCommand({
        TransactItems: [
          {
            Update: {
              TableName: getTableName(),
              Key: sessionKey(session.hash),
              UpdateExpression: 'SET last_seen_at = :lastSeenAt, expires_at = :expiresAt',
              ConditionExpression: condition,
              ExpressionAttributeValues: { ':lastSeenAt': lastSeenAt, ':expiresAt': expiresAt },
            },
          },
          ...session.accounts.map((account) => ({
            Update: {
              TableName: getTableName(),
              Key: accountIndexKey(account.id, session.hash),
              UpdateExpression: 'SET expires_at = :expiresAt',
              ConditionExpression: condition,
              ExpressionAttributeValues: { ':expiresAt': expiresAt },
            },
          })),
        ],
      }),
    );
  } catch (error) {
    // A missing item means the session is being deleted: ending any of its accounts ends the whole session.
    if (error instanceof TransactionCanceledException) {
      forget(session.hash);
      return null;
    }

    throw error;
  }

  const touched = { ...session, lastSeenAt, expiresAt };
  cacheSession(touched);

  return touched;
};

/**
 * Finds the live session of a cookie secret, extending its idle lifetime when it is due.
 */
export const findSession = async (secret: string) => {
  const hash = hashSessionSecret(secret);
  const session = await readSession(hash);

  // DynamoDB deletes expired items with a delay of up to days, so expiry is checked here.
  if (!session || session.expiresAt <= now()) {
    return null;
  }

  if (now() - session.lastSeenAt < SESSION_TOUCH_INTERVAL_SECONDS) {
    return session;
  }

  return touchSession(session);
};

/**
 * Replaces the cached accounts of a session and its active account. The set of accounts must not change: the index
 * items are left as they are.
 */
export const updateSessionAccounts = async (session: Session, accounts: SessionAccount[], activeAccountId: number) => {
  await getClient().send(
    new UpdateCommand({
      TableName: getTableName(),
      Key: sessionKey(session.hash),
      UpdateExpression: 'SET accounts = :accounts, active_account = :activeAccount',
      ConditionExpression: 'attribute_exists(pk)',
      ExpressionAttributeValues: { ':accounts': accounts, ':activeAccount': activeAccountId },
    }),
  );

  const updated = { ...session, accounts, activeAccountId };
  cacheSession(updated);

  return updated;
};

const deleteItems = async (hash: string, accountIds: number[]) => {
  forget(hash);

  await Promise.all(
    [sessionKey(hash), ...accountIds.map((accountId) => accountIndexKey(accountId, hash))].map((Key) =>
      getClient().send(new DeleteCommand({ TableName: getTableName(), Key })),
    ),
  );
};

export const deleteSession = (session: Session) =>
  deleteItems(
    session.hash,
    session.accounts.map((account) => account.id),
  );

const querySessionHashes = async (accountId: number) => {
  const hashes: string[] = [];
  let ExclusiveStartKey: Record<string, unknown> | undefined;

  do {
    const page = await getClient().send(
      new QueryCommand({
        TableName: getTableName(),
        KeyConditionExpression: 'pk = :pk',
        ExpressionAttributeValues: { ':pk': `ACCOUNT#${accountId}` },
        ProjectionExpression: 'sk',
        ExclusiveStartKey,
      }),
    );

    hashes.push(...(page.Items ?? []).map((item) => String(item.sk).replace(/^SESSION#/, '')));
    ExclusiveStartKey = page.LastEvaluatedKey;
  } while (ExclusiveStartKey);

  return hashes;
};

/**
 * Deletes every session that holds any of the accounts, except the one with the hash `keep`. Returns how many
 * sessions were deleted.
 */
export const deleteSessionsOfAccounts = async (accountIds: number[], keep?: string) => {
  const hashes = new Set((await Promise.all(accountIds.map(querySessionHashes))).flat());

  if (keep) {
    hashes.delete(keep);
  }

  await Promise.all(
    [...hashes].map(async (hash) => {
      const { Item } = await getClient().send(new GetCommand({ TableName: getTableName(), Key: sessionKey(hash) }));
      const held = ((Item as SessionItem | undefined)?.accounts ?? []).map((account) => account.id);

      // An index item whose session is already gone is removed too.
      await deleteItems(hash, [...new Set([...held, ...accountIds])]);
    }),
  );

  return hashes.size;
};
