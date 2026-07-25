export const AMENITY_QUERIES = Symbol('AMENITY_QUERIES');

export interface AmenityReadModel {
  id: number;
  name: string;
  images: string;
}

export interface IAmenityQueries {
  findAll(): Promise<AmenityReadModel[]>;
}
