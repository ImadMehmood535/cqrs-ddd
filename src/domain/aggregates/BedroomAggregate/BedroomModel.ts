import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({
  tableName: 'bedrooms',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class BedroomModel extends Model {
  @Column({ type: DataType.STRING(100), allowNull: false, field: 'name' })
  name!: string;

  @Column({ type: DataType.INTEGER, allowNull: false, field: 'area' })
  area!: number;
}
