import { Inject, Injectable } from '@nestjs/common';
import { LibraryAssetInput } from '../../../infrastructure/repositories/abstraction/IEventRepository';
import {
  ASSET_URL_RESOLVER,
  IAssetUrlResolver,
} from '../../../infrastructure/storage/abstraction/IAssetUrlResolver';
import {
  ATTACHMENT_STORAGE,
  IAttachmentStorage,
} from '../../../infrastructure/storage/abstraction/IAttachmentStorage';
import { libraryFilename } from './EventMediaRules';
import { UploadedEventFile } from './UploadedEventFile';

export interface FiledUpload {
  /** URL to store on the event: the public one, CloudFront in production. */
  location: string;
  asset: LibraryAssetInput;
}

/**
 * Turns an uploaded file into the URL the event stores and the media library row
 * that makes it browsable in the admin portal.
 */
@Injectable()
export class EventLibraryFiler {
  constructor(
    @Inject(ASSET_URL_RESOLVER)
    private readonly assetUrlResolver: IAssetUrlResolver,
    @Inject(ATTACHMENT_STORAGE)
    private readonly attachmentStorage: IAttachmentStorage,
  ) {}

  async file(
    file: UploadedEventFile,
    folderId: number,
    filenamePrefix: string,
  ): Promise<FiledUpload> {
    const location = this.assetUrlResolver.resolve(file.location);

    return {
      location,
      asset: {
        path: location,
        filename: libraryFilename(file, filenamePrefix),
        size: await this.attachmentStorage.sizeOf(file.key, file.size),
        folderId,
      },
    };
  }
}
