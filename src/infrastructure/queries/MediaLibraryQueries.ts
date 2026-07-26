import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AssetImageModel } from '../../domain/aggregates/AssetAggregate/AssetImageModel';
import { FolderModel } from '../../domain/aggregates/FolderAggregate/FolderModel';
import { IMediaLibraryQueries } from './abstraction/IMediaLibraryQueries';

@Injectable()
export class MediaLibraryQueries implements IMediaLibraryQueries {
  constructor(
    @InjectModel(FolderModel)
    private readonly folderModel: typeof FolderModel,
    @InjectModel(AssetImageModel)
    private readonly assetImageModel: typeof AssetImageModel,
  ) {}

  async folderExists(folderId: number): Promise<boolean> {
    const folder = await this.folderModel.findOne({
      where: { id: folderId },
      attributes: ['id'],
      raw: true,
    });

    return folder !== null;
  }

  async findAssetPathById(assetId: number): Promise<string | null> {
    const asset = await this.assetImageModel.findOne({
      where: { id: assetId },
      attributes: ['path'],
      raw: true,
    });

    return asset?.path ?? null;
  }
}
