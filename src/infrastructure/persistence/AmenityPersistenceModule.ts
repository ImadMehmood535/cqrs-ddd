import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AmenityModel } from '../../domain/aggregates/AmenityAggregate/AmenityModel';
import { AmenityQueries } from '../queries/AmenityQueries';
import { AMENITY_QUERIES } from '../queries/abstraction/IAmenityQueries';
import { AmenityRepository } from '../repositories/AmenityRepository';
import { AMENITY_REPOSITORY } from '../repositories/abstraction/IAmenityRepository';

@Module({
  imports: [SequelizeModule.forFeature([AmenityModel])],
  providers: [
    { provide: AMENITY_REPOSITORY, useClass: AmenityRepository },
    { provide: AMENITY_QUERIES, useClass: AmenityQueries },
  ],
  exports: [AMENITY_REPOSITORY, AMENITY_QUERIES],
})
export class AmenityPersistenceModule {}
