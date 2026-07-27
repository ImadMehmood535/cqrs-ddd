import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { DeveloperModel } from '@domain/aggregates/DeveloperAggregate/DeveloperModel';
import {
  DeveloperReadModel,
  IDeveloperQueries,
} from './abstraction/IDeveloperQueries';

@Injectable()
export class DeveloperQueries implements IDeveloperQueries {
  constructor(
    @InjectModel(DeveloperModel)
    private readonly developerModel: typeof DeveloperModel,
  ) {}

  async findAll(): Promise<DeveloperReadModel[]> {
    const rows = await this.developerModel.findAll({ order: [['id', 'ASC']] });
    return rows.map((row) => this.toReadModel(row));
  }

  async findById(id: number): Promise<DeveloperReadModel | null> {
    const row = await this.developerModel.findOne({ where: { id } });
    return row ? this.toReadModel(row) : null;
  }

  private toReadModel(row: DeveloperModel): DeveloperReadModel {
    return {
      id: row.id as number,
      name: row.name,
      bio: row.bio,
      images: row.images ?? [],
      featured: row.featured,
      isActive: row.isActive,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
