import { IQuery } from '@nestjs/cqrs';

export class GetUpcomingEventsByDeveloperQuery implements IQuery {
  constructor(public readonly developerName: string) {}
}
