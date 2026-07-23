import { ICommand } from '@nestjs/cqrs';

export class DeleteCountryCommand implements ICommand {
  constructor(public readonly id: number) {}
}
