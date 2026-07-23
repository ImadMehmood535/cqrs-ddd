import { ICommand } from '@nestjs/cqrs';

export class CreateCountryCommand implements ICommand {
  constructor(
    public readonly name: string,
    public readonly imageUrl: string,
  ) {}
}
