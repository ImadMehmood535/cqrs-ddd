import { IQuery } from '@nestjs/cqrs';

export class GetDeveloperQuery implements IQuery {
  constructor(public readonly id: number) {}
}
