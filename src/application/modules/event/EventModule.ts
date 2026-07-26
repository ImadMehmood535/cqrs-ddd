import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { HttpClientsModule } from '../../../infrastructure/http/HttpClientsModule';
import { EventPersistenceModule } from '../../../infrastructure/persistence/EventPersistenceModule';
import { StorageModule } from '../../../infrastructure/storage/StorageModule';
import { EventLibraryFiler } from './EventLibraryFiler';
import { BulkDeleteEventsCommandHandler } from './features/bulkdeleteevents/BulkDeleteEventsCommandHandler';
import { CreateEventCommandHandler } from './features/createevent/CreateEventCommandHandler';
import { DeleteEventCommandHandler } from './features/deleteevent/DeleteEventCommandHandler';
import { GetAllEventsQueryHandler } from './features/getallevents/GetAllEventsQueryHandler';
import { GetEventByIdQueryHandler } from './features/geteventbyid/GetEventByIdQueryHandler';
import { GetEventsByPeriodQueryHandler } from './features/geteventsbyperiod/GetEventsByPeriodQueryHandler';
import { GetEventsDropdownQueryHandler } from './features/geteventsdropdown/GetEventsDropdownQueryHandler';
import { GetUpcomingEventsByDeveloperQueryHandler } from './features/getupcomingeventsbydeveloper/GetUpcomingEventsByDeveloperQueryHandler';
import { UpdateEventCommandHandler } from './features/updateevent/UpdateEventCommandHandler';

const QUERY_HANDLERS = [
  GetAllEventsQueryHandler,
  GetEventsDropdownQueryHandler,
  GetUpcomingEventsByDeveloperQueryHandler,
  GetEventsByPeriodQueryHandler,
  GetEventByIdQueryHandler,
];

const COMMAND_HANDLERS = [
  CreateEventCommandHandler,
  UpdateEventCommandHandler,
  DeleteEventCommandHandler,
  BulkDeleteEventsCommandHandler,
];

@Module({
  imports: [
    CqrsModule,
    EventPersistenceModule,
    StorageModule,
    HttpClientsModule,
  ],
  providers: [EventLibraryFiler, ...QUERY_HANDLERS, ...COMMAND_HANDLERS],
  exports: [CqrsModule],
})
export class EventModule {}
