export const DEVELOPER_QUERIES = Symbol('DEVELOPER_QUERIES');

export interface DeveloperReadModel {
  id: number;
  name: string;
  bio: string | null;
  images: string[];
  featured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IDeveloperQueries {
  findAll(): Promise<DeveloperReadModel[]>;
  findById(id: number): Promise<DeveloperReadModel | null>;
}
