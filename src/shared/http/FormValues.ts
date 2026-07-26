/**
 * Readers for multipart/form-data fields, which arrive as strings however they
 * were typed on the client.
 */

/** Accepts the truthy spellings a form can produce for a boolean flag. */
export const toBoolean = (value: unknown): boolean =>
  value === true || value === 'true' || value === 1 || value === '1';

/**
 * Reads an integer flag such as `is_active`. Blank and non-numeric input becomes
 * NaN so the database rejects the write, rather than being quietly read as 0.
 */
export const toIntegerFlag = (value: unknown): number | undefined => {
  if (value === undefined) return undefined;
  if (typeof value === 'string' && value.trim() === '') return NaN;

  return Number(value);
};
