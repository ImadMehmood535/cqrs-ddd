import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { CountryModel } from './CountryModel';

@Table({ tableName: 'city' })
export class CityModel extends Model {
  @Column({ type: DataType.STRING(255), allowNull: false })
  name!: string;

  @Column({ type: DataType.STRING(2048), allowNull: false })
  imageUrl!: string;

  @ForeignKey(() => CountryModel)
  @Column({ type: DataType.INTEGER, allowNull: false })
  countryId!: number;

  @BelongsTo(() => CountryModel)
  country!: CountryModel;
}
