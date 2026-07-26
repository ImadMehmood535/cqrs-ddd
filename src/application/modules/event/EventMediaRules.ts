import { DomainError } from '../../../shared/errors/DomainError';
import { UploadedEventFile } from './UploadedEventFile';

// Events accept images only, whether uploaded or picked from the library.
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const ALLOWED_EXTENSIONS = ['jpeg', 'jpg', 'png'];

const extensionOf = (filename: string): string =>
  filename.split('.').pop()?.toLowerCase() ?? '';

/** A file may come from an upload or from the library, never from both. */
export const assertSingleSource = (
  hasUpload: boolean,
  hasLibraryReference: boolean,
  message: string,
): void => {
  if (hasUpload && hasLibraryReference) {
    throw new DomainError(message);
  }
};

export const parseFolderId = (folderId: string | number | undefined): number =>
  folderId ? parseInt(String(folderId), 10) : 0;

/** An uploaded file has to be filed somewhere in the library. */
export const assertFolderProvided = (
  hasUpload: boolean,
  folderId: number,
): void => {
  if (hasUpload && folderId === 0) {
    throw new DomainError(
      'Folder ID is required when attachment (file upload) is provided.',
    );
  }
};

/**
 * An upload is rejected only when neither its mime type nor its extension looks
 * like an image, which lets through the browsers that send a generic mime type.
 */
export const assertUploadIsImage = (
  file: UploadedEventFile,
  message: string,
): void => {
  if (
    !ALLOWED_MIME_TYPES.includes(file.mimetype) &&
    !ALLOWED_EXTENSIONS.includes(extensionOf(file.originalname))
  ) {
    throw new DomainError(message);
  }
};

export const assertUrlIsImage = (
  url: string,
  notAnImageMessage: string,
  malformedUrlMessage: string,
): void => {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    throw new DomainError(malformedUrlMessage);
  }

  if (!ALLOWED_EXTENSIONS.includes(extensionOf(pathname))) {
    throw new DomainError(notAnImageMessage);
  }
};

/**
 * Name the file is filed under in the library. The timestamp keeps it unique;
 * the extension falls back to the mime type when the upload has none.
 */
export const libraryFilename = (
  file: UploadedEventFile,
  prefix: string,
): string => {
  const originalFilename = file.originalname || 'event.jpg';
  let extension = extensionOf(originalFilename);

  if (!extension || extension === originalFilename) {
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg') {
      extension = 'jpg';
    } else if (file.mimetype === 'image/png') {
      extension = 'png';
    } else {
      extension = 'jpg';
    }
  }

  return `${prefix}_${Date.now()}.${extension}`;
};
