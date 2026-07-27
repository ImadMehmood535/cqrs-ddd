import { Project } from '@domain/aggregates/ProjectAggregate/Project';

export const PROJECT_REPOSITORY = Symbol('PROJECT_REPOSITORY');

export interface IProjectRepository {
  save(project: Project): Promise<Project>;
  updateProject(project: Project): Promise<void>;
  findById(id: number): Promise<Project | null>;
  existsBySlug(slug: string, exceptId?: number): Promise<boolean>;
  existsByDeveloperId(developerId: number): Promise<boolean>;
  delete(id: number): Promise<boolean>;
}
