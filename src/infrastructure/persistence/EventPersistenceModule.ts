import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AssetImageModel } from '../../domain/aggregates/AssetAggregate/AssetImageModel';
import { EventModel } from '../../domain/aggregates/EventAggregate/EventModel';
import { EventFormModel } from '../../domain/aggregates/EventFormAggregate/EventFormModel';
import { FolderModel } from '../../domain/aggregates/FolderAggregate/FolderModel';
import { EventQueries } from '../queries/EventQueries';
import { MediaLibraryQueries } from '../queries/MediaLibraryQueries';
import { EVENT_QUERIES } from '../queries/abstraction/IEventQueries';
import { MEDIA_LIBRARY_QUERIES } from '../queries/abstraction/IMediaLibraryQueries';
import { EventFormSync } from '../repositories/EventFormSync';
import { EventRepository } from '../repositories/EventRepository';
import { EVENT_FORM_SYNC } from '../repositories/abstraction/IEventFormSync';
import { EVENT_REPOSITORY } from '../repositories/abstraction/IEventRepository';

@Module({
  imports: [
    SequelizeModule.forFeature([
      EventModel,
      EventFormModel,
      AssetImageModel,
      FolderModel,
    ]),
  ],
  providers: [
    { provide: EVENT_REPOSITORY, useClass: EventRepository },
    { provide: EVENT_QUERIES, useClass: EventQueries },
    { provide: MEDIA_LIBRARY_QUERIES, useClass: MediaLibraryQueries },
    { provide: EVENT_FORM_SYNC, useClass: EventFormSync },
  ],
  exports: [
    EVENT_REPOSITORY,
    EVENT_QUERIES,
    MEDIA_LIBRARY_QUERIES,
    EVENT_FORM_SYNC,
  ],
})
export class EventPersistenceModule {}
