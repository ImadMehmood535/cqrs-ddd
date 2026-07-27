import { ICommand } from '@nestjs/cqrs';

export class DeleteDeveloperCommand implements ICommand {
  constructor(public readonly id: number) {}
}
