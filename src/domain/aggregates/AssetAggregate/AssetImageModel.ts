import { Column, DataType, Model, Table } from 'sequelize-typescript';

/**
 * Media library row. Events write into it so an uploaded attachment or carousel
 * image also shows up in the asset library the admin portal browses.
 */
@Table({ tableName: 'tbl_assets', modelName: 'Assect_image', timestamps: true })
export class AssetImageModel extends Model {
  @Column({ type: DataType.STRING, allowNull: true, defaultValue: null })
  type!: string | null;

  @Column({ type: DataType.STRING, allowNull: false })
  filename!: string;

  @Column({ type: DataType.STRING, allowNull: false })
  path!: string;

  @Column({ type: DataType.INTEGER, allowNull: false })
  size!: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  folderId!: number;

  @Column({ type: DataType.STRING, allowNull: true, defaultValue: null })
  thumbnail!: string | null;

  @Column({ type: DataType.STRING, allowNull: true, defaultValue: null })
  slug!: string | null;
}
