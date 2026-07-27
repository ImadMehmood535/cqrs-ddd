import { IQuery } from '@nestjs/cqrs';

export class GetDeveloperProjectsQuery implements IQuery {
  constructor(public readonly developerId: number) {}
}
