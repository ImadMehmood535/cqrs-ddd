import { Column, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'book' })
export class Book extends Model {
  @Column
  title: string;
}
