import { ICommand } from '@nestjs/cqrs';
import { ProjectProps } from '@domain/aggregates/ProjectAggregate/Project';

export class CreateProjectCommand implements ICommand {
  constructor(public readonly props: ProjectProps) {}
}
