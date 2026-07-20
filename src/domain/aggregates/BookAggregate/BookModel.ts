import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'book' })
export class BookModel extends Model {
  @Column({ type: DataType.STRING(255), allowNull: false })
  title!: string;
}
