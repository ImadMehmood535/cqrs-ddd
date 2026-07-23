import { CityEntity } from '@domain/aggregates/CountryAggregate/CityEntity';
import { Country } from '@domain/aggregates/CountryAggregate/Country';

export const COUNTRY_REPOSITORY = Symbol('COUNTRY_REPOSITORY');

export interface ICountryRepository {
  save(country: Country): Promise<Country>;
  findById(id: number): Promise<Country | null>;
  findAll(): Promise<Country[]>;
  existsByName(name: string): Promise<boolean>;
  delete(id: number): Promise<boolean>;
  insertCity(city: CityEntity): Promise<CityEntity>;
  removeCity(countryId: number, cityId: number): Promise<void>;
}
