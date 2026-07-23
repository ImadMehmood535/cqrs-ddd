export const COUNTRY_QUERIES = Symbol('COUNTRY_QUERIES');

export interface CityReadModel {
  id: number;
  name: string;
  imageUrl: string;
}

export interface CountryReadModel {
  id: number;
  name: string;
  imageUrl: string;
  cities: CityReadModel[];
}

export interface ICountryQueries {
  findAll(): Promise<CountryReadModel[]>;
  findById(id: number): Promise<CountryReadModel | null>;
}
