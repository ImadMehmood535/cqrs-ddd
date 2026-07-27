import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Developer } from '@domain/aggregates/DeveloperAggregate/Developer';
import { DeveloperModel } from '@domain/aggregates/DeveloperAggregate/DeveloperModel';
import { IDeveloperRepository } from './abstraction/IDeveloperRepository';

@Injectable()
export class DeveloperRepository implements IDeveloperRepository {
  constructor(
    @InjectModel(DeveloperModel)
    private readonly developerModel: typeof DeveloperModel,
  ) {}

  // save is only for creating a new developer.
  async save(developer: Developer): Promise<Developer> {
    const created = await this.developerModel.create({
      name: developer.name,
      bio: developer.bio,
      images: developer.images,
      featured: developer.featured,
      isActive: developer.isActive,
    });

    return Developer.rehydrate(created.id as number, {
      name: created.name,
      bio: created.bio,
      images: created.images,
      featured: created.featured,
      isActive: created.isActive,
    });
  }

  async updateDeveloper(developer: Developer): Promise<void> {
    await this.developerModel.update(
      {
        name: developer.name,
        bio: developer.bio,
        images: developer.images,
        featured: developer.featured,
        isActive: developer.isActive,
      },
      { where: { id: developer.id as number } },
    );
  }

  async findById(id: number): Promise<Developer | null> {
    const row = await this.developerModel.findOne({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async delete(id: number): Promise<boolean> {
    const destroyed = await this.developerModel.destroy({ where: { id } });
    return destroyed > 0;
  }

  private toDomain(row: DeveloperModel): Developer {
    return Developer.rehydrate(row.id as number, {
      name: row.name,
      bio: row.bio,
      images: row.images ?? [],
      featured: row.featured,
      isActive: row.isActive,
    });
  }
}
