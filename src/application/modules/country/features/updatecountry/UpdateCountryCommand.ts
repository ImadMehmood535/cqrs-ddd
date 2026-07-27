import { ICommand } from '@nestjs/cqrs';

export class UpdateCountryCommand implements ICommand {
  constructor(
    public readonly id: number,
    public readonly name: string,
    public readonly imageUrl: string,
  ) {}
}
