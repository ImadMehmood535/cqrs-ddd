import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { randomUUID } from 'crypto';
import { Op, Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { AssetImageModel } from '../../domain/aggregates/AssetAggregate/AssetImageModel';
import {
  Event,
  EventState,
} from '../../domain/aggregates/EventAggregate/Event';
import { EventModel } from '../../domain/aggregates/EventAggregate/EventModel';
import { EventRecord } from '../queries/abstraction/IEventQueries';
import {
  IEventRepository,
  LibraryAssetInput,
} from './abstraction/IEventRepository';

@Injectable()
export class EventRepository implements IEventRepository {
  constructor(
    @InjectConnection()
    private readonly sequelize: Sequelize,
    @InjectModel(EventModel)
    private readonly eventModel: typeof EventModel,
    @InjectModel(AssetImageModel)
    private readonly assetImageModel: typeof AssetImageModel,
  ) {}

  async findById(id: string): Promise<Event | null> {
    const record = await this.eventModel.findOne({
      where: { id, is_deleted: 0 },
    });

    if (!record) return null;

    return Event.rehydrate(record.id as number, this.toState(record));
  }

  async create(
    event: Event,
    libraryAssets: LibraryAssetInput[] = [],
  ): Promise<EventRecord> {
    return this.sequelize.transaction(async (transaction) => {
      await this.registerLibraryAssets(libraryAssets, transaction);

      const created = await this.eventModel.create(
        { ...event.toState() },
        { transaction },
      );

      return created.toJSON();
    });
  }

  async update(
    event: Event,
    libraryAssets: LibraryAssetInput[] = [],
  ): Promise<void> {
    await this.sequelize.transaction(async (transaction) => {
      await this.registerLibraryAssets(libraryAssets, transaction);

      await this.eventModel.update(event.toState(), {
        where: { id: event.id },
        transaction,
      });
    });
  }

  async softDeleteMany(
    ids: (string | number)[],
    modifiedBy: number,
  ): Promise<number> {
    const [affectedRows] = await this.eventModel.update(
      { is_deleted: 1, modified_by: modifiedBy, cta: null },
      { where: { id: { [Op.in]: ids }, is_deleted: 0 } },
    );

    return affectedRows;
  }

  // Events only ever file images, so the library row's type is fixed and no
  // thumbnail is derived.
  private async registerLibraryAssets(
    libraryAssets: LibraryAssetInput[],
    transaction: Transaction,
  ): Promise<void> {
    for (const asset of libraryAssets) {
      await this.assetImageModel.create(
        {
          path: asset.path,
          filename: asset.filename,
          size: asset.size,
          folderId: asset.folderId,
          type: 'image',
          thumbnail: null,
          slug: randomUUID(),
        },
        { transaction },
      );
    }
  }

  private toState(record: EventModel): EventState {
    return {
      event_name: record.event_name,
      start_time: record.start_time,
      event_date: record.event_date,
      venue: record.venue,
      cta: record.cta,
      cta_caption: record.cta_caption,
      project: record.project,
      link: record.link,
      developer: record.developer,
      community: record.community,
      city: record.city,
      attachment: record.attachment,
      crousal_image: record.crousal_image,
      is_active: record.is_active,
      is_publish: record.is_publish,
      is_featured: record.is_featured,
      is_deleted: record.is_deleted,
      created_by: record.created_by,
      modified_by: record.modified_by,
    };
  }
}
