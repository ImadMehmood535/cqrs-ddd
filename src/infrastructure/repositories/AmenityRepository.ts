import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Amenity } from '../../domain/aggregates/AmenityAggregate/Amenity';
import { AmenityModel } from '../../domain/aggregates/AmenityAggregate/AmenityModel';
import { IAmenityRepository } from './abstraction/IAmenityRepository';

@Injectable()
export class AmenityRepository implements IAmenityRepository {
  constructor(
    @InjectModel(AmenityModel)
    private readonly amenityModel: typeof AmenityModel,
  ) {}

  async save(amenity: Amenity): Promise<Amenity> {
    if (amenity.id === null) {
      const created = await this.amenityModel.create({
        name: amenity.name,
        images: amenity.images,
      });
      return Amenity.rehydrate(
        created.id as number,
        created.name,
        created.images,
      );
    }

    await this.amenityModel.update(
      { name: amenity.name, images: amenity.images },
      { where: { id: amenity.id } },
    );

    return amenity;
  }
}
