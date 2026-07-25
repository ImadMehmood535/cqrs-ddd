import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AmenityModel } from '../../domain/aggregates/AmenityAggregate/AmenityModel';
import {
  AmenityReadModel,
  IAmenityQueries,
} from './abstraction/IAmenityQueries';

@Injectable()
export class AmenityQueries implements IAmenityQueries {
  constructor(
    @InjectModel(AmenityModel)
    private readonly amenityModel: typeof AmenityModel,
  ) {}

  async findAll(): Promise<AmenityReadModel[]> {
    return this.amenityModel.findAll({
      attributes: ['id', 'name', 'images'],
      raw: true,
    }) as unknown as Promise<AmenityReadModel[]>;
  }
}
