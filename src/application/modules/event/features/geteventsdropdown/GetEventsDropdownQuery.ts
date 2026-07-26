import { IQuery } from '@nestjs/cqrs';

export class GetEventsDropdownQuery implements IQuery {
  constructor(
    public readonly page?: string,
    public readonly limit?: string,
    public readonly search?: string,
    public readonly excludeWithForm?: string,
  ) {}
}
