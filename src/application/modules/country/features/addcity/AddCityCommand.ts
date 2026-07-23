import { ICommand } from '@nestjs/cqrs';

export class AddCityCommand implements ICommand {
  constructor(
    public readonly countryId: number,
    public readonly name: string,
    public readonly imageUrl: string,
  ) {}
}
