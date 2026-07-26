export const ATTACHMENT_STORAGE = Symbol('ATTACHMENT_STORAGE');

export interface IAttachmentStorage {
  /**
   * Authoritative size of a freshly uploaded object. Falls back to the size
   * multer reported when the bucket cannot be queried, so a missing
   * `s3:GetObject` permission never fails the request.
   */
  sizeOf(key: string, fallbackSize: number): Promise<number>;

  /** Best-effort removal of a replaced attachment; failures are swallowed. */
  deleteByUrl(url: string): Promise<void>;
}
