import { ICommand } from '@nestjs/cqrs';

export class CreateAmenityCommand implements ICommand {
  constructor(
    public readonly name: string,
    // Caller-supplied external image URL (takes precedence when present).
    public readonly imageUrl?: string,
    // S3 object URL of the uploaded `images` file, if one was uploaded.
    public readonly uploadedLocation?: string,
  ) {}
}
