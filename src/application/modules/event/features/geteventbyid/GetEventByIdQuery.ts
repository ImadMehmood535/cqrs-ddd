import { IQuery } from '@nestjs/cqrs';

export class GetEventByIdQuery implements IQuery {
  constructor(public readonly eventId: string) {}
}
