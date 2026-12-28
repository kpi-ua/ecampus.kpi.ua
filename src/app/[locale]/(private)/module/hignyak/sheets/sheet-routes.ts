import { notFound } from 'next/navigation';

import { parseAsId } from '@/lib/search-params';
import { dsrSheetKinds, type DsrSheetKind } from '@/types/models/dsr-sheets';

import { DSR_PATH } from '../routes';

export function getSheetKind(value: string): DsrSheetKind {
  const kind = dsrSheetKinds.find((item) => item === value);
  if (!kind) {
    notFound();
  }

  return kind;
}

export function getSheetRouteId(value: string) {
  const id = parseAsId.parse(value.replace(/^0+(?=\d)/, ''));
  if (id === null) {
    notFound();
  }

  return id;
}

export function getDsrSheetsPath(kind: DsrSheetKind) {
  return `${DSR_PATH}/sheets/${kind}`;
}
