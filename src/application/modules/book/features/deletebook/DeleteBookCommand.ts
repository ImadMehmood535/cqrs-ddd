import { ICommand } from '@nestjs/cqrs';

export class DeleteBookCommand implements ICommand {
  constructor(public readonly id: number) {}
}
