/**
 * The `code` of an error response of the Campus API, if it has one. The body of the response stays readable.
 */
export const readErrorCode = async (response: Response): Promise<string | undefined> => {
  try {
    const body = await response.clone().json();

    return typeof body?.code === 'string' ? body.code : undefined;
  } catch {
    return undefined;
  }
};
