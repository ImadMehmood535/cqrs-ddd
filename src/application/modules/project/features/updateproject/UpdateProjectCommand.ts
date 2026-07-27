import { ICommand } from '@nestjs/cqrs';
import { ProjectProps } from '@domain/aggregates/ProjectAggregate/Project';

export class UpdateProjectCommand implements ICommand {
  constructor(
    public readonly id: number,
    public readonly props: ProjectProps,
  ) {}
}
