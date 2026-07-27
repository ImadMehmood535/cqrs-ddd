import { ICommand } from '@nestjs/cqrs';

export class UpdateCityCommand implements ICommand {
  constructor(
    public readonly countryId: number,
    public readonly cityId: number,
    public readonly name: string,
    public readonly imageUrl: string,
  ) {}
}
