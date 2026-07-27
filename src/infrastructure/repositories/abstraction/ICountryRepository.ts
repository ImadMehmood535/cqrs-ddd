import { CityEntity } from '@domain/aggregates/CountryAggregate/CityEntity';
import { Country } from '@domain/aggregates/CountryAggregate/Country';

export const COUNTRY_REPOSITORY = Symbol('COUNTRY_REPOSITORY');

export interface ICountryRepository {
  save(country: Country): Promise<Country>;
  updateCountry(country: Country): Promise<void>;
  findById(id: number): Promise<Country | null>;
  findAll(): Promise<Country[]>;
  existsByName(name: string, exceptId?: number): Promise<boolean>;
  delete(id: number): Promise<boolean>;
  insertCity(city: CityEntity): Promise<CityEntity>;
  updateCity(city: CityEntity): Promise<void>;
  removeCity(countryId: number, cityId: number): Promise<void>;
}
