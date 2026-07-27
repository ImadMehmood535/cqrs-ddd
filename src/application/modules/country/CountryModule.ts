import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { CountryPersistenceModule } from '@infrastructure/persistence/CountryPersistenceModule';
import { AddCityCommandHandler } from './features/addcity/AddCityCommandHandler';
import { CreateCountryCommandHandler } from './features/createcountry/CreateCountryCommandHandler';
import { DeleteCountryCommandHandler } from './features/deletecountry/DeleteCountryCommandHandler';
import { GetCitiesQueryHandler } from './features/getcities/GetCitiesQueryHandler';
import { GetCountriesQueryHandler } from './features/getcountries/GetCountriesQueryHandler';
import { GetCountryQueryHandler } from './features/getcountry/GetCountryQueryHandler';
import { RemoveCityCommandHandler } from './features/removecity/RemoveCityCommandHandler';
import { UpdateCityCommandHandler } from './features/updatecity/UpdateCityCommandHandler';
import { UpdateCountryCommandHandler } from './features/updatecountry/UpdateCountryCommandHandler';

@Module({
  imports: [CqrsModule, CountryPersistenceModule],
  providers: [
    CreateCountryCommandHandler,
    UpdateCountryCommandHandler,
    DeleteCountryCommandHandler,
    AddCityCommandHandler,
    UpdateCityCommandHandler,
    RemoveCityCommandHandler,
    GetCountryQueryHandler,
    GetCountriesQueryHandler,
    GetCitiesQueryHandler,
  ],
  exports: [CqrsModule],
})
export class CountryModule {}
