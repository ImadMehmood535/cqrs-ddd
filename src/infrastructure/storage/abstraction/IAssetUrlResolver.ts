export const ASSET_URL_RESOLVER = Symbol('ASSET_URL_RESOLVER');

export interface IAssetUrlResolver {
  /**
   * Resolves a stored S3 object URL to the public URL that should be persisted
   * (rewritten to CloudFront in production, unchanged otherwise).
   */
  resolve(location: string): string;
}
