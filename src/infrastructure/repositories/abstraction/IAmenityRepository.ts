import { Amenity } from '../../../domain/aggregates/AmenityAggregate/Amenity';

export const AMENITY_REPOSITORY = Symbol('AMENITY_REPOSITORY');

export interface IAmenityRepository {
  save(amenity: Amenity): Promise<Amenity>;
}
