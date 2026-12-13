import saveAs from 'file-saver';

import { ThesisFile } from '@/types/models/thesis';

/** Saves the file under the name the API gave it; `fallbackName` only when it gave none. */
export const saveThesisFile = ({ file, fileName }: ThesisFile, fallbackName: string) =>
  saveAs(file, fileName ?? fallbackName);
