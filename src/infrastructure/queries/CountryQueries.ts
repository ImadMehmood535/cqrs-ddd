import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CityModel } from '@domain/aggregates/CountryAggregate/CityModel';
import { CountryModel } from '@domain/aggregates/CountryAggregate/CountryModel';
import {
  CountryReadModel,
  ICountryQueries,
} from './abstraction/ICountryQueries';

@Injectable()
export class CountryQueries implements ICountryQueries {
  constructor(
    @InjectModel(CountryModel)
    private readonly countryModel: typeof CountryModel,
  ) {}

  async findAll(): Promise<CountryReadModel[]> {
    const rows = await this.countryModel.findAll({
      attributes: ['id', 'name', 'imageUrl'],
      include: [
        // also known as eager loadingS
        {
          model: CityModel,
          as: 'cities',
          attributes: ['id', 'name', 'imageUrl'],
        },
      ],
      order: [
        ['id', 'ASC'],
        ['cities', 'id', 'ASC'],
      ],
    });

    return rows.map((row) => this.toReadModel(row));
  }

  async findById(id: number): Promise<CountryReadModel | null> {
    const row = await this.countryModel.findOne({
      where: { id },
      attributes: ['id', 'name', 'imageUrl'],
      include: [
        {
          model: CityModel,
          as: 'cities',
          attributes: ['id', 'name', 'imageUrl'],
        },
      ],
      order: [['cities', 'id', 'ASC']],
    });

    return row ? this.toReadModel(row) : null;
  }

  private toReadModel(row: CountryModel): CountryReadModel {
    return {
      id: row.id as number,
      name: row.name,
      imageUrl: row.imageUrl,
      cities: (row.cities ?? []).map((city) => ({
        id: city.id as number,
        name: city.name,
        imageUrl: city.imageUrl,
      })),
    };
  }
}
