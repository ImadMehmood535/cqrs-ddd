/**
 * A file multer has already streamed to S3. `location` is the raw bucket URL;
 * the command handlers put it through the asset URL resolver before storing it,
 * so production rows hold CloudFront URLs.
 */
export interface UploadedEventFile {
  location: string;
  key: string;
  originalname: string;
  mimetype: string;
  size: number;
}
