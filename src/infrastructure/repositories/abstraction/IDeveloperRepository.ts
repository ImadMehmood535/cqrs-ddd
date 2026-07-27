import { Developer } from '@domain/aggregates/DeveloperAggregate/Developer';

export const DEVELOPER_REPOSITORY = Symbol('DEVELOPER_REPOSITORY');

export interface IDeveloperRepository {
  save(developer: Developer): Promise<Developer>;
  updateDeveloper(developer: Developer): Promise<void>;
  findById(id: number): Promise<Developer | null>;
  delete(id: number): Promise<boolean>;
}
