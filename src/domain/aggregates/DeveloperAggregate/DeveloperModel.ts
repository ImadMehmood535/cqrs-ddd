import {
  Column,
  CreatedAt,
  DataType,
  HasMany,
  Model,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { ProjectModel } from '@domain/aggregates/ProjectAggregate/ProjectModel';

@Table({ tableName: 'developer', underscored: true })
export class DeveloperModel extends Model {
  @Column({ type: DataType.STRING(255), allowNull: false })
  name!: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  bio!: string | null;

  @Column({ type: DataType.JSON, allowNull: false, defaultValue: [] })
  images!: string[];

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  featured!: boolean;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: true })
  isActive!: boolean;

  @HasMany(() => ProjectModel, { onDelete: 'RESTRICT' })
  projects!: ProjectModel[];

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;
}
