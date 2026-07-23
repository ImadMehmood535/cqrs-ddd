import { IQuery } from '@nestjs/cqrs';

export class GetCountryQuery implements IQuery {
  constructor(public readonly id: number) {}
}
