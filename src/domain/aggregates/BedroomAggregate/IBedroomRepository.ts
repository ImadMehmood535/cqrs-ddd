import { Bedroom } from './Bedroom';

export const BEDROOM_REPOSITORY = Symbol('BEDROOM_REPOSITORY');

export interface IBedroomRepository {
  findById(id: number): Promise<Bedroom | null>;
  findAll(): Promise<Bedroom[]>;
  create(bedroom: Bedroom): Promise<Bedroom>;
  update(bedroom: Bedroom): Promise<Bedroom>;
  delete(id: number): Promise<void>;
}
