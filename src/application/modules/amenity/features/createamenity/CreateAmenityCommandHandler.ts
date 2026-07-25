import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Amenity } from '../../../../../domain/aggregates/AmenityAggregate/Amenity';
import {
  ASSET_URL_RESOLVER,
  IAssetUrlResolver,
} from '../../../../../infrastructure/storage/abstraction/IAssetUrlResolver';
import {
  AMENITY_REPOSITORY,
  IAmenityRepository,
} from '../../../../../infrastructure/repositories/abstraction/IAmenityRepository';
import { CreateAmenityCommand } from './CreateAmenityCommand';
import { CreateAmenityResponse } from './CreateAmenityResponse';

@CommandHandler(CreateAmenityCommand)
export class CreateAmenityCommandHandler implements ICommandHandler<
  CreateAmenityCommand,
  CreateAmenityResponse
> {
  constructor(
    @Inject(AMENITY_REPOSITORY)
    private readonly amenityRepository: IAmenityRepository,
    @Inject(ASSET_URL_RESOLVER)
    private readonly assetUrlResolver: IAssetUrlResolver,
  ) {}

  async execute(command: CreateAmenityCommand): Promise<CreateAmenityResponse> {
    const images = command.imageUrl
      ? command.imageUrl
      : command.uploadedLocation
        ? this.assetUrlResolver.resolve(command.uploadedLocation)
        : '';

    const amenity = Amenity.create(command.name, images);
    const saved = await this.amenityRepository.save(amenity);
    return CreateAmenityResponse.fromDomain(saved);
  }
}
