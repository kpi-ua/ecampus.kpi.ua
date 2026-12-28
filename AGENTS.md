# AGENTS.md — eCampus KPI Project Guide

<!-- BEGIN kpi-ua/.ai: synced from https://github.com/kpi-ua/.ai, do not edit here -->

## Organisation rules

@.ai/AGENTS.md

This repository follows the kpi-ua organisation rules in [`.ai/`](.ai/). Read them before working here and take
the rules from there:

- [`.ai/AGENTS.md`](.ai/AGENTS.md) — working rules: Jira, branches, commits, pull requests, code, language,
  validation, secrets, live systems, review.
- [`.ai/GIT_MESSAGES.md`](.ai/GIT_MESSAGES.md) — commit messages, pull request titles and descriptions.

The files in `.ai/` are copies from kpi-ua/.ai: change them there, not here. The rest of this file is this
repository's own context; where it departs from `.ai/`, it says so explicitly.
<!-- END kpi-ua/.ai -->

## Project Overview

Electronic Campus (eCampus) for Igor Sikorsky Kyiv Polytechnic Institute - a full-stack web application for educational management. Supports study sheet management, certificates, grading, announcements, and academic modules.

## Tech Stack

- **Framework**: Next.js 16.4.6 (App Router with Turbopack)
- **React**: 19.1.0 with Server Components
- **Language**: TypeScript 5+ (strict mode)
- **Styling**: Tailwind CSS 4.1.10
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Forms**: React Hook Form + Zod validation
- **i18n**: next-intl (Ukrainian default, English)
- **Backend**: External Campus API (REST; ecampus signs a short-lived ES256 token per request)

## Quick Commands

```bash
pnpm run dev          # Start dev server with Turbopack
pnpm run build        # Production build
pnpm run start        # Run production server
pnpm run lint         # Run Oxlint
pnpm run lint:fix     # Fix auto-fixable lint issues
pnpm run format       # Format with Oxfmt (including imports and Tailwind classes)
pnpm run format:check # Check formatting without writing
pnpm run lint         # Run Oxlint
pnpm run tsc          # Type check only
pnpm run storybook    # Start Storybook on port 6006
```

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── [locale]/          # Locale-based routing (uk, en)
│   │   ├── (public)/      # Public routes (auth, support)
│   │   └── (private)/     # Protected routes (modules)
│   └── api/               # API routes (healthz, kpi-id)
├── actions/               # Server actions (auth, certificates, etc.)
├── components/
│   ├── ui/               # shadcn/ui components (43+)
│   └── typography/       # Text components
├── hooks/                # Custom React hooks
├── lib/                  # Utilities & constants
├── middleware/           # Auth & i18n middleware
├── types/                # TypeScript types & enums
├── messages/             # Translation files (en.json, uk.json)
└── i18n/                 # i18n configuration
```

## Code Style

- **Oxlint**: `.oxlintrc.json` preserves supported Next.js, React, React Hooks, accessibility, and import rules, plus required braces. The legacy `react/no-deprecated` rule has no native equivalent;
- **Oxfmt**: `.oxfmtrc.json` uses single quotes, trailing commas, 120 print width, LF line endings, and built-in Tailwind class sorting with the project's Tailwind v4 stylesheet.
- **Imports**: Sorted with Oxfmt into external packages, `@/` aliases, and relative imports. Run `pnpm run format` after `pnpm run lint:fix`.
- **Path alias**: `@/*` maps to `./src/*`

## TypeScript Configuration

Strict mode enabled with:

- `noUnusedLocals`, `noUnusedParameters`
- `noImplicitReturns`, `strictNullChecks`
- `noFallthroughCasesInSwitch`

## Key Patterns

### Server Actions

```typescript
'use server';
// Actions in src/actions/*.actions.ts
```

### API Client

```typescript
import { campusFetch } from '@/lib/client';
// Sends the session's ES256 user token (src/lib/session/) to the Campus API
```

### Translations

- Files: `src/messages/{uk,en}.json`
- Supported tags: `<p>`, `<br/>`, `<h1-h6>`, `<ul>`, `<li>`, `<tel>`, `<email>`

### SVG Imports

```typescript
import Icon from './icon.svg'; // As React component
import iconUrl from './icon.svg?url'; // As URL string
```

## Environment Variables

Required in `.env.development` / `.env.production`:

- `CAMPUS_API_BASE_PATH` - Backend API URL
- `ROOT_COOKIE_DOMAIN` - domain of the `SID` cookie
- `OLD_CAMPUS_URL` - Legacy campus URL
- `NEXT_PUBLIC_RECAPTCHA_KEY` - reCAPTCHA v3 key
- `APP_ENV` - `development` or `production`; in development, legacy modules open inside eCampus.
  The migrated Deputy Dean pages and CSV export require development. In other environments, the menu links to legacy Deputy Dean.
- `KPI_ID_URL` - KPI ID server URL
- `KPI_ID_APP_ID` - KPI ID OAuth app ID
- `KPI_ID_APP_SECRET` - secret of that KPI ID client; ecampus redeems the authorization code itself
- `BASE_URL` - the public origin of ecampus (`https://ecampus.kpi.ua`, `https://ecampus.cloud.kpi.ua`); Better Auth
  builds the KPI ID redirect URI from it. `BETTER_AUTH_URL`, which the cluster still sets, wins when both are set
- `BETTER_AUTH_SECRET` - at least 32 random bytes; Better Auth encrypts and signs the session cookies with it, so
  changing it signs everyone out
- `BFF_SIGNING_KEY` - ECDSA P-256 private key, PKCS#8 PEM, that signs the tokens for the Campus API; optional
  `BFF_PREVIOUS_PUBLIC_KEY` (SPKI PEM) keeps the key before a rotation in the JWKS

`KPI_ID_APP_SECRET`, `BETTER_AUTH_SECRET` and `BFF_SIGNING_KEY` are secrets: in the cluster they come from Secrets Manager (`ecs/ecampus`,
`ecs/ecampus-dev`), locally from a `.env.local` that is never committed.

The server-only variables above are read at runtime and can be configured with Docker `-e` variables.
`NEXT_PUBLIC_RECAPTCHA_KEY` remains a build-time value and cannot be overridden when the container starts.
New per-environment values must stay server-only (no `NEXT_PUBLIC_` prefix), since Next.js inlines
`NEXT_PUBLIC_*` values at build time.

## Authentication

ecampus is a backend-for-frontend; Better Auth (`src/lib/auth/`) keeps its sessions, without a database for now
(KBX-1789; a DynamoDB store shared by the projects is to follow). It is set up by the shared `createAuth` of `@kpi-ua/ui`
(kpi-ua/ui-library); what is specific to ecampus is in plugins. The package comes from GitHub Packages, which
wants a `read:packages` token even to read: see "Run project locally" and "Build container" in `README.md`.

- **Session**: in encrypted cookies only: `ecampus.session_token` (signed) and `ecampus.session_data` (JWE with the
  Campus accounts, split into chunks when large), `__Secure-` prefixed in production. Idle lifetime 1 h (the data
  cookie; the proxy writes it again at most every 5 min), absolute 24 h (fixed at sign-in). Better Auth's
  per-process memory database only holds a sign-in while it runs (`forgetSignIn`).
- **One session per person**: a KPI ID sign-in holds all of the person's Campus accounts. With several, `/login/kpi-id`
  lists them (cookie `kpi-id-accounts`) and the chosen one starts a new sign-in, which KPI ID answers without asking
  again; that account is active. A password sign-in holds one account; `admin:user` signs an administrator in on
  behalf of the user and keeps the administrator as `actor`.
- **Campus API calls**: `campusFetch` and `fileUpload` sign an ES256 user token for the active account (5 min, reused
  until 30 s before expiry; claims `iss=ecampus`, `aud=core-api`, `token_use=user`, `id`, `sub`, `sid`, `act`). The
  public keys are at `GET /.well-known/jwks.json`. `internal/auth/*` (password check, accounts of a KPI ID person,
  an account by its id) take a service token (`src/lib/session/core-auth.ts`).
- **Sign-in**: KPI ID through Better Auth's `genericOAuth` (state, nonce and PKCE; the code redeemed with
  `KPI_ID_APP_SECRET`, the identity token checked against KPI ID's keys). `/api/kpi-id` starts it, Better
  Auth serves the registered redirect URI `/api/auth/callback/kpi-id`, and the after-hook of the plugin
  `kpi-id-accounts-plugin.ts` reads the Campus accounts of `student_ids` / `employee_ids`. Every failure, Better Auth's
  or ours, ends on `/login/kpi-id-failed?error=<code>`, which shows only the codes listed in `src/lib/kpi-id.ts`.
  Passwords through the plugin
  `campus-password-plugin.ts` (server-only endpoint) and `internal/auth/password`, with the Campus API's lockout. The
  routes of Better Auth are served under `/api/auth` (`src/app/api/auth/[...all]/route.ts`).
- **Rights**: the proxy (`src/proxy/`, Node.js runtime) requires a live session and opens `/module/<name>` only when
  the active account's cached `modules` hold it; the Campus API checks the rights again on every call.
- **Ending sessions**: logout deletes this browser's cookies; a copy of them stays valid until it expires, since there
  is no store to revoke it in, and a password change or reset ends no session either. A 401 with `account_disabled`
  drops this browser's cookies.
- **Old campus**: the `SID` cookie on `ROOT_COOKIE_DOMAIN` still carries the Campus API's legacy session id of the
  active account for campus.kpi.ua. A password change or reset ends that id at the Campus API, so ecampus then sets the
  `SID` of this browser again (`refreshLegacySession`), after a reset only when the reset account is the active one:
  a key of another account must not renew it. Other browsers get a new one at their next sign-in.
- Code of honor acceptance required for new users

## Locales

- Default: Ukrainian (uk)
- Supported: English (en)
- URL pattern: `/{locale}/...`

## Deployment

- Docker multi-stage build (Node 24-alpine)
- Standalone output mode
- GitHub Actions CI/CD
- Image: `kpiua/ecampus.kpi.ua`

## Testing

No testing framework currently configured.

## Useful Paths

- Components: `src/components/ui/`
- Server actions: `src/actions/`
- Types/Enums: `src/types/`
- Translations: `src/messages/`
- Middleware: `src/middleware/`

---

# Conventions

The _de facto_ conventions used in this repo. Follow them so PRs match what already exists and don't churn through review.

## Golden rule

Before adding a new pattern, open 2–3 existing modules under `src/app/[locale]/(private)/module/` and copy their structure. If you find yourself introducing an abstraction (custom layout view, new helper file, new wrapper component) that no other module uses, stop — there is almost certainly an existing pattern you should be following instead.

Concrete examples of recent drift to avoid:

- Adding a separate mobile card view inside a table component (no other table does this — `<Table>` is used as-is).
- Wrapping create/edit forms in modal `<Dialog>` for primary CRUD flows. Inline forms above the table are the convention (see `announcement-management.tsx`).
- Inventing a new file type like `schema.ts` when the form's Zod schema is small enough to live next to `useForm`.

---

## 1. Module folder layout

```
src/app/[locale]/(private)/module/<name>/
├── page.tsx                # async server component, fetches data
├── page.content.tsx        # optional client wrapper for interactive UI
├── constants.ts            # module-local enums / keys
├── types.ts                # module-local types
├── utils/                  # module-local helpers (one file per concern)
└── components/
    ├── <name>-table.tsx
    ├── <name>-form.tsx
    └── <name>-<thing>.tsx
```

- `page.tsx` is **always** a server component. It fetches data (via server actions in `@/actions/`), declares `generateMetadata`, and renders inside `<SubLayout>`. See `module/rating/page.tsx`, `module/certificates/page.tsx`, `module/facultycertificate/page.tsx`.
- A module needs no `loading.tsx` of its own: `(private)/loading.tsx` and `module/loading.tsx` show the shared `LoadingScreen` whenever a page or a module is opened. A `loading.tsx` fires only when the child segment of its own folder changes, so add one inside a module only for navigation within it — nested routes (`curatorlecturer`, `biblioteka`, `k7-form`), search params that the page fetches by (`announcementseditor`), or a module `layout.tsx` that should stay on screen while the page loads (`vedomoststud`).
- Heavy interactive logic goes into a client component imported from `./components/`. Use `page.content.tsx` only when you need a thin client wrapper around the whole page (see `facultycertificate/page.content.tsx`).
- File names are **kebab-case**. Suffix-based naming: `*-table.tsx`, `*-form.tsx`, `*-dialog.tsx`, `*-card.tsx`, `*-filters.tsx`.
- Module-local helpers live in `<module>/utils/<concern>.ts` (one helper per file — see `facultycertificate/utils/print-certificate.ts`, `button-state-controller.ts`). Do not create a single grab-bag `utils.ts` unless the file genuinely covers a single concern (e.g. `certificates/utils.ts` only has badge styling helpers).

## 2. Tables

Use a **single** `<Table>` rendered identically across breakpoints. **Never add a parallel `md:hidden` mobile card view** — no other table in this codebase does that, and reviewers will push back.

Reference: `module/facultycertificate/components/all-docs-table.tsx`, `module/certificates/components/history-table.tsx`, `module/studysheet/[id]/components/journal-table.tsx`.

Standard wiring for a paginated, sortable table:

```tsx
import { useTranslations } from 'next-intl';
import { memo } from 'react';

import { Paragraph } from '@/components/typography';
import { PaginationWithLinks } from '@/components/ui/pagination-with-links';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Show } from '@/components/utils/show';
import { usePagination } from '@/hooks/use-pagination';
import { useTableSort } from '@/hooks/use-table-sort';
import { PAGE_SIZE_DEFAULT } from '@/lib/constants/page-size';

export const ThingsTable = memo(function ThingsTable({ items, totalCount }: Props) {
  const t = useTranslations('private.things.table');
  const { sortedRows, sortHandlers, getSortDirection } = useTableSort(items, undefined, ['created']);
  const { paginatedItems } = usePagination(PAGE_SIZE_DEFAULT, sortedRows);

  if (items.length === 0) {
    return <Paragraph className="my-0 py-12 text-center text-sm text-muted-foreground">{t('empty')}</Paragraph>;
  }

  return (
    <>
      <Table>{/* ... */}</Table>
      <Show when={!!totalCount}>
        <PaginationWithLinks page={1} pageSize={PAGE_SIZE_DEFAULT} totalCount={totalCount ?? 0} />
      </Show>
    </>
  );
});
```

- Empty state: inline early return with a translated `<Paragraph>`.
- Pagination is conditional via `<Show when={...}>` — don't show it when there's only one page worth of rows.
- Use `PAGE_SIZE_DEFAULT` from `@/lib/constants/page-size` (or `PAGE_SIZE_SMALL` for compact lists). Don't hardcode page sizes.

## 3. Server actions

- File location: `src/actions/<domain>.actions.ts`. The `.actions.ts` suffix is required.
- First line: `'use server';`.
- HTTP via `campusFetch<T>(url, init?)` from `@/lib/client` — it adds the session's user token and base path. Do not write `fetch()` directly.
- After mutations, call `revalidatePath('/module/<name>')` (or `'layout'` granularity when shared layout data changes). See `certificates.actions.ts` and `announcement.actions.ts`.
- Error handling has two flavors in the codebase:
  - **Throw** on non-OK (`certificates.actions.ts`) — caller wraps in try/catch with `useServerErrorToast`.
  - **Return a safe default** like `{ items: [], total: 0 }` (`announcement.actions.ts`) when the page can render an empty state.
    Pick one consistently per action and document the contract via the return type.

## 4. Forms (React Hook Form + Zod)

- Schema: define inline above `useForm` via `z.object({...})`. Co-locating in a separate `schema.ts` is acceptable only when the schema is large or shared between create/edit flows — most forms keep it inline (see `module/msg/components/broadcast.tsx`, `facultycertificate/components/reject-dialog.tsx`).
- Type: `type FormValues = z.infer<typeof formSchema>`.
- Validation messages: use translated strings, e.g. `z.string().min(1, { message: t('validation.title-required') })`.
- Submit button: prefer `<Button loading={form.formState.isSubmitting}>` over `disabled={...}` — the `Button` component auto-disables while loading and shows a spinner. Mirrors the login form.
- Errors from server actions: `try { await action(...) } catch { errorToast(); }` using `useServerErrorToast()`.
- For create vs. edit, pass an optional `id` / `initialValues` to one form component rather than duplicating the form. See `announcement-form.tsx`.
- **Inline forms over modal dialogs** for primary CRUD. Use `<Dialog>` only for confirmations (delete) or secondary actions (reject with reason).

## 5. Imports

- `'use client'` is line 1, no blank lines above it.
- Use `@/` path aliases everywhere except true sibling imports (`./schema`, `./components/x`).
- Import sorting is enforced by Oxfmt — let `pnpm run format` do it. Don't hand-order.
- SVG icons: import from the central index at `@/app/images` (e.g. `import { PencilRegular, EyeBold } from '@/app/images'`). Lucide icons (`lucide-react`) are also used directly when no in-house icon exists.

## 6. Component declaration style

Prefer named event handlers over inline functions in JSX. Define handlers such as `const handleSave = () => { ... }`
in the component and pass them directly, for example `onClick={handleSave}`. When a callback needs a row-specific
argument, keep the inline function limited to passing that argument to the handler.

Always use curly braces for conditional and loop bodies (`if`, `else`, `for`, `for...of`, `for...in`, `while`, and `do...while`), even for a single statement or early return. Oxlint enforces this with `curly: ['error', 'all']`.

The codebase has two coexisting styles:

```tsx
// Older modules (rating, studysheet, msg, certificates) — function declaration
export function ThingsTable({ items }: Props) { ... }

// Newer / Izvarin-authored components (auth, validate-certificate, announcements-card,
// announcementseditor) — arrow + const
export const ThingsTable = ({ items }: Props) => { ... };
```

**For new code, prefer the arrow form** (`export const X = (props) => {}`) — this is the recent direction set in commit `6c3ee36` ("Switch new components to Izvarin's arrow-export convention"). When editing an existing file, match what's already there — don't mix styles within a module.

Memoization: only wrap in `memo(function Name() {})` when the component is rendered in a hot list or accepts stable props that benefit from referential equality. `AllDocsTable` is the only current example; don't add `memo` reflexively.

## 7. Translations

- Define `const INTL_NAMESPACE = 'private.<modulename>'` at the top of each `page.tsx`.
- Server: `getTranslations({ locale, namespace: INTL_NAMESPACE })` in `generateMetadata`, `getTranslations(INTL_NAMESPACE)` in the page body.
- Client: `useTranslations('private.<modulename>.<section>')` — scope per section (`.table`, `.form`, `.actions`, `.status`, `.validation`).
- Add new keys to **both** `src/messages/uk.json` and `src/messages/en.json`. Ukrainian is the source of truth.
- Shared/global keys live under `global.*` (e.g. `global.server-error`, `global.enums.<name>`).

## 8. Hooks (use these instead of reinventing)

In `src/hooks/`:

| Hook                                               | Purpose                                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `usePagination(pageSize, items)`                   | Slices items + reads/writes `?page=` URL param                                       |
| `useTableSort(rows, getSortValue?, sortableKeys?)` | Client-side column sorting, returns `{ sortedRows, sortHandlers, getSortDirection }` |
| `useServerErrorToast()`                            | `errorToast()` showing the standard `'global.server-error'` message                  |
| `useToast()`                                       | Manual toasts: `toast({ title, description, variant: 'destructive' })`               |
| `useLocalStorage(key, default)`                    | Persist client state                                                                 |
| `useIsMobile()`                                    | Viewport check (use sparingly — Tailwind breakpoints are usually enough)             |

If you need a hook only inside one module, put it in `<module>/hooks.ts` (see `module/rating/hooks.ts`).

## 9. UI components (`src/components/ui/`)

Pick from the existing set before creating new primitives. Available: `accordion`, `alert`, `alert-dialog`, `aspect-ratio`, `avatar`, `badge`, `breadcrumb`, `button`, `card`, `carousel`, `checkbox`, `collapsible`, `command`, `dialog`, `dropdown-menu`, `form`, `input`, `label`, `locale-switch`, `multi-select`, `pagination`, `pagination-with-links`, `password-input`, `popover`, `profile-picture`, `radio-group`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `sort-icon`, `switch`, `table`, `tabs`, `text-button`, `text-divider`, `textarea`, `toast`, `toaster`, `tooltip`.

Notable variants:

- `<Button variant="primary|secondary|tertiary" size="small|medium|big" loading={...}>`
- `<Badge variant="neutral|success|error|red|blue|orange|purple|yellow|default">`

Conditional rendering helper: `<Show when={cond} fallback={null}>` from `@/components/utils/show`.

- In the `adminvote` module, do not add explicit `aria-*` attributes to feature components. Use the visible labels and existing UI primitives; keep the primitives' built-in attributes intact.

### Typography

- Use the existing typography components from `@/components/typography` instead of raw `<h1>`–`<h6>` and `<p>` tags in pages and feature components: `Heading1`–`Heading6`, `Paragraph`, and `Description`.
- Choose the heading component by semantic level. Adjust `className` to match the design, including responsive typography and default paragraph margins when necessary.
- Keep specialized UI components such as `DialogTitle`, `DialogDescription`, `AlertDialogTitle`, and `AlertDialogDescription` for their accessible semantics; do not replace them with raw HTML tags.
- Raw heading and paragraph tags belong inside the shared typography/UI primitives themselves, not new feature markup.

## 10. Types

- Reuse existing enums from `src/types/enums/` in models and components. For `educationLevel`, use `EducationLevel` from `@/types/enums/education-level`. If an API returns different labels, map them to the shared enum at the API boundary.

- Domain models: `src/types/models/<domain>/<thing>.ts` (e.g. `types/models/certificate/certificate.ts`, `types/models/announcement.ts`).
- Module-local types: `<module>/types.ts`.
- Component props: `interface Props { ... }` declared just above the component in the same file.
- `interface` for object/prop shapes; `type` for unions, mapped types, and `z.infer` aliases.

## 11. Constants

- Shared: `src/lib/constants/<domain>.ts` (`page-size.ts`, `cookies.ts`, `cache-tags.ts`, `modules.ts`, ...).
- Module-local: `<module>/constants.ts` — exports `enum` for keyed sets (`DeanCeritificateKey`, `EmploymentType`).
- Never hardcode page sizes, cookie names, or module URL keys in components.

## 12. Dates

Use `formatDate` from `@/lib/utils` with its default `YYYY-MM-DD` format for displayed dates, native `<input type="date">` values, and API date-only values. Do not override the format just for display. Keep date-only form state and API request values in `YYYY-MM-DD` format. Do not add custom `dayjs(...).format(...)` calls in feature code; keep formatting implementation inside the shared utility.

Compare dates with Day.js (`isBefore`, `isAfter`, `isSame`) using `'day'` precision for date-only rules. Never compare display-formatted strings or call `formatDate` to prepare values for comparisons. Validate dates before applying ordering or overlap rules. For inclusive interval overlap, use `!start.isAfter(otherEnd, 'day') && !end.isBefore(otherStart, 'day')`; shared boundary dates count as overlapping.

Native date inputs provide `YYYY-MM-DD` values. If an external source requires another date format, parse it explicitly with Day.js's `customParseFormat` plugin in strict mode before comparing dates; do not rely on automatic parsing of localized date strings.

Use `dayjs` for date arithmetic and comparisons. Use `isOutdated` from `@/lib/date.utils` for "is this in the past" checks. No moment.js, no manual `Date.toLocaleString` for UI.

## 13. Error handling pattern

```tsx
const { errorToast } = useServerErrorToast();
const { toast } = useToast();

const handleSomething = async () => {
  try {
    await someServerAction();
    toast({ title: t('success.title'), description: t('success.description') });
  } catch {
    errorToast();
  }
};
```

Don't surface raw error messages from the API to users — `errorToast()` shows the localized `'global.server-error'` message. If you need a specific error UX, add a translation key under `global.*` rather than concatenating strings.

---

## Pre-PR checklist

Before opening the PR, run:

```bash
pnpm run lint     # oxlint
pnpm run tsc      # type check
pnpm run format:check $(git diff --name-only main..HEAD)
```

Quick self-review pass:

- [ ] Did I add translation keys to **both** `uk.json` and `en.json`?
- [ ] Did I call `revalidatePath` after a mutating server action?
- [ ] Are inputs controlled? (Recent review feedback: `MultipleSelector` was switched from uncontrolled to controlled — uncontrolled defaults are a code smell here.)
- [ ] Did I run `pnpm run format` so formatting matches Oxfmt?
