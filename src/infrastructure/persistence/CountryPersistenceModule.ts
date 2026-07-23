import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CityModel } from '@domain/aggregates/CountryAggregate/CityModel';
import { CountryModel } from '@domain/aggregates/CountryAggregate/CountryModel';
import { COUNTRY_QUERIES } from '@infrastructure/queries/abstraction/ICountryQueries';
import { CountryQueries } from '@infrastructure/queries/CountryQueries';
import { COUNTRY_REPOSITORY } from '@infrastructure/repositories/abstraction/ICountryRepository';
import { CountryRepository } from '@infrastructure/repositories/CountryRepository';

@Module({
  imports: [SequelizeModule.forFeature([CountryModel, CityModel])],
  providers: [
    { provide: COUNTRY_REPOSITORY, useClass: CountryRepository },
    { provide: COUNTRY_QUERIES, useClass: CountryQueries },
  ],
  exports: [COUNTRY_REPOSITORY, COUNTRY_QUERIES],
})
export class CountryPersistenceModule {}
