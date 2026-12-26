import saveAs from 'file-saver';

import { ThesisActionResult, ThesisFile } from '@/types/models/thesis';

/** Saves the exported file under the name the API gave it; `fallbackName` only when it gave none. */
export const downloadThesisFile = async (
  exportFile: () => Promise<ThesisActionResult<ThesisFile>>,
  fallbackName: string,
) => {
  const result = await exportFile();
  if (result.ok) {
    saveAs(result.file, result.fileName ?? fallbackName);
  }
  return result;
};
