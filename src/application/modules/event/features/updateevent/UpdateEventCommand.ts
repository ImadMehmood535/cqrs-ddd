import { ICommand } from '@nestjs/cqrs';
import { UploadedEventFile } from '../../UploadedEventFile';
import { UpdateEventRequest } from './UpdateEventRequest';

export class UpdateEventCommand implements ICommand {
  constructor(
    public readonly eventId: string,
    /** Authenticated user, recorded as the editor. */
    public readonly userId: number,
    public readonly request: UpdateEventRequest,
    public readonly attachmentFile: UploadedEventFile | null,
    public readonly crousalFile: UploadedEventFile | null,
  ) {}
}
