import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Bedroom } from '../../../domain/aggregates/BedroomAggregate/Bedroom';
import { IBedroomRepository } from '../../../domain/aggregates/BedroomAggregate/IBedroomRepository';
import { BedroomModel } from '../../../domain/aggregates/BedroomAggregate/BedroomModel';

@Injectable()
export class BedroomRepository implements IBedroomRepository {
  constructor(
    @InjectModel(BedroomModel)
    private readonly bedroomModel: typeof BedroomModel,
  ) {}

  async findAll(): Promise<Bedroom[]> {
    const rows = await this.bedroomModel.findAll();
    return rows.map((row) => this.toDomain(row));
  }

  async findById(id: number): Promise<Bedroom | null> {
    const row = await this.bedroomModel.findOne({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async create(bedroom: Bedroom): Promise<Bedroom> {
    const created = await this.bedroomModel.create({
      name: bedroom.name,
      area: bedroom.area,
    });
    return this.toDomain(created);
  }

  async update(bedroom: Bedroom): Promise<Bedroom> {
    await this.bedroomModel.update(
      { name: bedroom.name, area: bedroom.area },
      { where: { id: bedroom.id } },
    );
    return bedroom;
  }

  async delete(id: number): Promise<void> {
    await this.bedroomModel.destroy({ where: { id } });
  }

  private toDomain(model: BedroomModel): Bedroom {
    return Bedroom.rehydrate(model.id as number, model.name, model.area);
  }
}
