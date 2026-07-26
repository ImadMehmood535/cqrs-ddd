import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiResponse as ApiResponseDoc,
  ApiTags,
} from '@nestjs/swagger';
import { BulkDeleteEventsCommand } from '../../application/modules/event/features/bulkdeleteevents/BulkDeleteEventsCommand';
import { BulkDeleteEventsRequest } from '../../application/modules/event/features/bulkdeleteevents/BulkDeleteEventsRequest';
import { BulkDeleteEventsResponse } from '../../application/modules/event/features/bulkdeleteevents/BulkDeleteEventsResponse';
import { CreateEventCommand } from '../../application/modules/event/features/createevent/CreateEventCommand';
import { CreateEventRequest } from '../../application/modules/event/features/createevent/CreateEventRequest';
import { CreateEventResponse } from '../../application/modules/event/features/createevent/CreateEventResponse';
import { DeleteEventCommand } from '../../application/modules/event/features/deleteevent/DeleteEventCommand';
import { DeleteEventResponse } from '../../application/modules/event/features/deleteevent/DeleteEventResponse';
import { GetAllEventsQuery } from '../../application/modules/event/features/getallevents/GetAllEventsQuery';
import { GetAllEventsRequest } from '../../application/modules/event/features/getallevents/GetAllEventsRequest';
import { GetAllEventsResponse } from '../../application/modules/event/features/getallevents/GetAllEventsResponse';
import { GetEventByIdQuery } from '../../application/modules/event/features/geteventbyid/GetEventByIdQuery';
import { GetEventByIdResponse } from '../../application/modules/event/features/geteventbyid/GetEventByIdResponse';
import { GetEventsByPeriodQuery } from '../../application/modules/event/features/geteventsbyperiod/GetEventsByPeriodQuery';
import { GetEventsByPeriodRequest } from '../../application/modules/event/features/geteventsbyperiod/GetEventsByPeriodRequest';
import { GetEventsByPeriodResponse } from '../../application/modules/event/features/geteventsbyperiod/GetEventsByPeriodResponse';
import { GetEventsDropdownQuery } from '../../application/modules/event/features/geteventsdropdown/GetEventsDropdownQuery';
import { GetEventsDropdownRequest } from '../../application/modules/event/features/geteventsdropdown/GetEventsDropdownRequest';
import { GetEventsDropdownResponse } from '../../application/modules/event/features/geteventsdropdown/GetEventsDropdownResponse';
import { GetUpcomingEventsByDeveloperQuery } from '../../application/modules/event/features/getupcomingeventsbydeveloper/GetUpcomingEventsByDeveloperQuery';
import { GetUpcomingEventsByDeveloperResponse } from '../../application/modules/event/features/getupcomingeventsbydeveloper/GetUpcomingEventsByDeveloperResponse';
import { UpdateEventCommand } from '../../application/modules/event/features/updateevent/UpdateEventCommand';
import { UpdateEventRequest } from '../../application/modules/event/features/updateevent/UpdateEventRequest';
import { UpdateEventResponse } from '../../application/modules/event/features/updateevent/UpdateEventResponse';
import { UploadedEventFile } from '../../application/modules/event/UploadedEventFile';
import { CurrentUser } from '../decorators/CurrentUser';
import { AuthGuard } from '../guards/AuthGuard';

/** The two multipart fields events accept: a main attachment and a carousel image. */
const EVENT_UPLOAD_FIELDS = [
  { name: 'attachment', maxCount: 1 },
  { name: 'crousal_image', maxCount: 1 },
];

// multer-s3 augments each file with the S3 `location` and object `key`.
type UploadedS3File = Express.Multer.File & { location: string; key: string };

interface EventUploads {
  attachment?: UploadedS3File[];
  crousal_image?: UploadedS3File[];
}

const toUploadedFile = (
  file: UploadedS3File | undefined,
): UploadedEventFile | null =>
  file
    ? {
        location: file.location,
        key: file.key,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
      }
    : null;

@ApiTags('event')
@Controller()
export class EventController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('events/getAllEvents')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin listing of events with status counts' })
  @ApiResponseDoc({ status: 200, type: GetAllEventsResponse })
  getAllEvents(
    @Query() request: GetAllEventsRequest,
  ): Promise<GetAllEventsResponse> {
    return this.queryBus.execute<GetAllEventsQuery, GetAllEventsResponse>(
      new GetAllEventsQuery(request.page, request.limit, request.search),
    );
  }

  @Get('events/dropdown')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lightweight event list (id + name) for dropdowns' })
  @ApiResponseDoc({ status: 200, type: GetEventsDropdownResponse })
  getEventsDropdown(
    @Query() request: GetEventsDropdownRequest,
  ): Promise<GetEventsDropdownResponse> {
    return this.queryBus.execute<
      GetEventsDropdownQuery,
      GetEventsDropdownResponse
    >(
      new GetEventsDropdownQuery(
        request.page,
        request.limit,
        request.search,
        request.excludeWithForm,
      ),
    );
  }

  @Get('events/developer/:developer_name/upcoming')
  @ApiOperation({ summary: "A developer's upcoming published events" })
  @ApiResponseDoc({ status: 200, type: GetUpcomingEventsByDeveloperResponse })
  getUpcomingEventsByDeveloper(
    @Param('developer_name') developerName: string,
  ): Promise<GetUpcomingEventsByDeveloperResponse> {
    return this.queryBus.execute<
      GetUpcomingEventsByDeveloperQuery,
      GetUpcomingEventsByDeveloperResponse
    >(new GetUpcomingEventsByDeveloperQuery(developerName));
  }

  @Get('events')
  @ApiOperation({
    summary: 'Published events grouped by date, plus highlights',
  })
  @ApiResponseDoc({ status: 200, type: GetEventsByPeriodResponse })
  getEventsByPeriod(
    @Query() request: GetEventsByPeriodRequest,
    @Headers('authorization') authorization?: string,
  ): Promise<GetEventsByPeriodResponse> {
    return this.queryBus.execute<
      GetEventsByPeriodQuery,
      GetEventsByPeriodResponse
    >(new GetEventsByPeriodQuery(request.period, request.date, authorization));
  }

  @Post('event')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileFieldsInterceptor(EVENT_UPLOAD_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create an event' })
  @ApiResponseDoc({ status: 200, type: CreateEventResponse })
  createEvent(
    @Body() request: CreateEventRequest,
    @UploadedFiles() files: EventUploads,
    @CurrentUser() userId: number,
  ): Promise<CreateEventResponse> {
    return this.commandBus.execute<CreateEventCommand, CreateEventResponse>(
      new CreateEventCommand(
        userId,
        request,
        toUploadedFile(files?.attachment?.[0]),
        toUploadedFile(files?.crousal_image?.[0]),
      ),
    );
  }

  @Get('event/:event_id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Fetch a single event by id' })
  @ApiResponseDoc({ status: 200, type: GetEventByIdResponse })
  getEventById(
    @Param('event_id') eventId: string,
  ): Promise<GetEventByIdResponse> {
    return this.queryBus.execute<GetEventByIdQuery, GetEventByIdResponse>(
      new GetEventByIdQuery(eventId),
    );
  }

  // Declared before `event/:event_id` so "bulkDelete" is not read as an id.
  @Put('event/bulkDelete')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Soft-delete many events at once' })
  @ApiResponseDoc({ status: 200, type: BulkDeleteEventsResponse })
  bulkDeleteEvent(
    @Body() request: BulkDeleteEventsRequest,
    @CurrentUser() userId: number,
  ): Promise<BulkDeleteEventsResponse> {
    return this.commandBus.execute<
      BulkDeleteEventsCommand,
      BulkDeleteEventsResponse
    >(new BulkDeleteEventsCommand(request.event_ids, userId));
  }

  @Put('event/:event_id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileFieldsInterceptor(EVENT_UPLOAD_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update an event' })
  @ApiResponseDoc({ status: 200, type: UpdateEventResponse })
  updateEvent(
    @Param('event_id') eventId: string,
    @Body() request: UpdateEventRequest,
    @UploadedFiles() files: EventUploads,
    @CurrentUser() userId: number,
  ): Promise<UpdateEventResponse> {
    return this.commandBus.execute<UpdateEventCommand, UpdateEventResponse>(
      new UpdateEventCommand(
        eventId,
        userId,
        request,
        toUploadedFile(files?.attachment?.[0]),
        toUploadedFile(files?.crousal_image?.[0]),
      ),
    );
  }

  @Delete('event/:event_id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Soft-delete a single event' })
  @ApiResponseDoc({ status: 200, type: DeleteEventResponse })
  deleteEvent(
    @Param('event_id') eventId: string,
    @CurrentUser() userId: number,
  ): Promise<DeleteEventResponse> {
    return this.commandBus.execute<DeleteEventCommand, DeleteEventResponse>(
      new DeleteEventCommand(eventId, userId),
    );
  }
}
