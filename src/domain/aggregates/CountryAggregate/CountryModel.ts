import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { CityModel } from './CityModel';

@Table({ tableName: 'country' })
export class CountryModel extends Model {
  @Column({ type: DataType.STRING(255), allowNull: false })
  name!: string;

  @Column({ type: DataType.STRING(2048), allowNull: false })
  imageUrl!: string;

  @HasMany(() => CityModel, { onDelete: 'CASCADE' })
  cities!: CityModel[];
}
