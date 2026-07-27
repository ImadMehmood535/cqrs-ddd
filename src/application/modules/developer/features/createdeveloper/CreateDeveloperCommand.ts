import { ICommand } from '@nestjs/cqrs';

export class CreateDeveloperCommand implements ICommand {
  constructor(
    public readonly name: string,
    public readonly bio: string | null,
    public readonly images: string[],
    public readonly featured: boolean,
    public readonly isActive: boolean,
  ) {}
}
