import {
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  Model,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { DeveloperModel } from '@domain/aggregates/DeveloperAggregate/DeveloperModel';

@Table({ tableName: 'project', underscored: true })
export class ProjectModel extends Model {
  @Column({ type: DataType.STRING(255), allowNull: false })
  projectName!: string;

  @Column({ type: DataType.STRING(255), allowNull: false })
  slug!: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  aboutTitle!: string | null;

  @Column({ type: DataType.STRING(2048), allowNull: true })
  projectBanner!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  amenitiesTitle!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  nearbyTitle!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  mapTitle!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  lifestyleTitle!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  documentsTitle!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  galleryTitle!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  paymentTitle!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  projectConstructionUpdate!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  commissionTitle!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  location!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  projectType!: string | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  description!: string | null;

  @Column({ type: DataType.DECIMAL(14, 2), allowNull: true })
  startingPrice!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  estimation!: string | null;

  @Column({ type: DataType.STRING(2048), allowNull: true })
  locationLink!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  estimatedRentalRoi!: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  thirdParty!: string | null;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  isPublish!: boolean;

  @ForeignKey(() => DeveloperModel)
  @Column({ type: DataType.INTEGER, allowNull: false })
  developerId!: number;

  @BelongsTo(() => DeveloperModel)
  developer!: DeveloperModel;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;
}
