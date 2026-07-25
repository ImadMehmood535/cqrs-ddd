import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'tbl_amenitities', timestamps: false })
export class AmenityModel extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  name!: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  images!: string;
}
