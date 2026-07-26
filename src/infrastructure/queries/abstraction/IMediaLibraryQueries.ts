export const MEDIA_LIBRARY_QUERIES = Symbol('MEDIA_LIBRARY_QUERIES');

export interface IMediaLibraryQueries {
  /** True when the folder an upload is being filed under exists. */
  folderExists(folderId: number): Promise<boolean>;

  /** Stored path of a library asset, used when a caller picks an existing image. */
  findAssetPathById(assetId: number): Promise<string | null>;
}
