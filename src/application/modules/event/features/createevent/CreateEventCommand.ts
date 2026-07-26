import { ICommand } from '@nestjs/cqrs';
import { UploadedEventFile } from '../../UploadedEventFile';
import { CreateEventRequest } from './CreateEventRequest';

export class CreateEventCommand implements ICommand {
  constructor(
    /** Authenticated user, recorded as the event's author. */
    public readonly userId: number,
    public readonly request: CreateEventRequest,
    public readonly attachmentFile: UploadedEventFile | null,
    public readonly crousalFile: UploadedEventFile | null,
  ) {}
}
