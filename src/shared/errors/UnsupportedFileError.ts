/** Raised by the upload pipeline when a file's mime type is not accepted. */
export class UnsupportedFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsupportedFileError';
  }
}
