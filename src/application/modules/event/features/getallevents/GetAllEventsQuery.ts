import { IQuery } from '@nestjs/cqrs';

export class GetAllEventsQuery implements IQuery {
  constructor(
    public readonly page?: string,
    public readonly limit?: string,
    public readonly search?: string,
  ) {}
}
