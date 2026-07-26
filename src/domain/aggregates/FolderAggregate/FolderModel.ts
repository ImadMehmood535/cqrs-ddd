import { Column, DataType, Model, Table } from 'sequelize-typescript';

/**
 * Media library folder. Events only read it, to confirm the folder an uploaded
 * file is filed under actually exists.
 */
@Table({ tableName: 'tbl_folder', modelName: 'Folder', timestamps: true })
export class FolderModel extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  name!: string;

  // Null for root folders.
  @Column({ type: DataType.INTEGER, allowNull: true })
  parentId!: number | null;
}
