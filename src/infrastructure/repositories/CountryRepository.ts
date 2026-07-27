import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { col, fn, Op, where } from 'sequelize';
import { CityEntity } from '@domain/aggregates/CountryAggregate/CityEntity';
import { CityModel } from '@domain/aggregates/CountryAggregate/CityModel';
import { Country } from '@domain/aggregates/CountryAggregate/Country';
import { CountryModel } from '@domain/aggregates/CountryAggregate/CountryModel';
import { ICountryRepository } from './abstraction/ICountryRepository';

@Injectable()
export class CountryRepository implements ICountryRepository {
  constructor(
    @InjectModel(CountryModel)
    private readonly countryModel: typeof CountryModel,
    @InjectModel(CityModel)
    private readonly cityModel: typeof CityModel,
  ) {}

  async findById(id: number): Promise<Country | null> {
    const row = await this.countryModel.findOne({
      where: { id },
      include: [{ model: CityModel, as: 'cities' }],
      order: [['cities', 'id', 'ASC']],
    });

    return row ? this.toDomain(row) : null;
  }

  async findAll(): Promise<Country[]> {
    const rows = await this.countryModel.findAll({
      include: [{ model: CityModel, as: 'cities' }],
      order: [
        ['id', 'ASC'],
        ['cities', 'id', 'ASC'],
      ],
    });

    return rows.map((row) => this.toDomain(row));
  }

  async existsByName(name: string, exceptId?: number): Promise<boolean> {
    const nameMatch = where(
      fn('lower', col('name')),
      name.trim().toLowerCase(),
    );

    const count = await this.countryModel.count({
      where:
        exceptId === undefined
          ? nameMatch
          : { [Op.and]: [nameMatch, { id: { [Op.ne]: exceptId } }] },
    });

    return count > 0;
  }

  // save is only for creating a new country.
  async save(country: Country): Promise<Country> {
    const created = await this.countryModel.create({
      name: country.name,
      imageUrl: country.imageUrl,
    });

    return Country.rehydrate(
      created.id as number,
      created.name,
      created.imageUrl,
      [],
    );
  }

  async updateCountry(country: Country): Promise<void> {
    await this.countryModel.update(
      { name: country.name, imageUrl: country.imageUrl },
      { where: { id: country.id as number } },
    );
  }

  async delete(id: number): Promise<boolean> {
    const destroyed = await this.countryModel.destroy({ where: { id } });
    return destroyed > 0;
  }

  async insertCity(city: CityEntity): Promise<CityEntity> {
    const created = await this.cityModel.create({
      name: city.name,
      imageUrl: city.imageUrl,
      countryId: city.countryId,
    });

    return CityEntity.rehydrate(
      created.id as number,
      created.name,
      created.imageUrl,
      created.countryId,
    );
  }

  async updateCity(city: CityEntity): Promise<void> {
    await this.cityModel.update(
      { name: city.name, imageUrl: city.imageUrl },
      { where: { id: city.id as number, countryId: city.countryId } },
    );
  }

  async removeCity(countryId: number, cityId: number): Promise<void> {
    await this.cityModel.destroy({ where: { id: cityId, countryId } });
  }

  private toDomain(row: CountryModel): Country {
    const cities = (row.cities ?? []).map((city) =>
      CityEntity.rehydrate(
        city.id as number,
        city.name,
        city.imageUrl,
        city.countryId,
      ),
    );

    return Country.rehydrate(row.id as number, row.name, row.imageUrl, cities);
  }
}
