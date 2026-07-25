import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { AmenityPersistenceModule } from '../../../infrastructure/persistence/AmenityPersistenceModule';
import { StorageModule } from '../../../infrastructure/storage/StorageModule';
import { CreateAmenityCommandHandler } from './features/createamenity/CreateAmenityCommandHandler';
import { GetAmenitiesQueryHandler } from './features/getamenities/GetAmenitiesQueryHandler';

@Module({
  imports: [CqrsModule, AmenityPersistenceModule, StorageModule],
  providers: [CreateAmenityCommandHandler, GetAmenitiesQueryHandler],
  exports: [CqrsModule],
})
export class AmenityModule {}
