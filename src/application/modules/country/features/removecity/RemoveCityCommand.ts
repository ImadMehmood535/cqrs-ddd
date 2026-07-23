import { ICommand } from '@nestjs/cqrs';

export class RemoveCityCommand implements ICommand {
  constructor(
    public readonly countryId: number,
    public readonly cityId: number,
  ) {}
}
