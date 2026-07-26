import { IQuery } from '@nestjs/cqrs';

export class GetEventsByPeriodQuery implements IQuery {
  constructor(
    public readonly period?: string,
    public readonly date?: string,
    /**
     * The caller's `Authorization` header, forwarded to the projects service so
     * the project lookup runs with the same identity.
     */
    public readonly authorization?: string,
  ) {}
}
