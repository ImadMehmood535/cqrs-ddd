import { Column, DataType, Model, Table } from 'sequelize-typescript';

// `modelName` is pinned to 'Event' because the events-dropdown filter reaches
// into the generated SQL with a `"Event"."id"` reference.
@Table({ tableName: 'tbl_events', modelName: 'Event', timestamps: true })
export class EventModel extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  event_name!: string;

  @Column({ type: DataType.STRING, allowNull: false })
  start_time!: string;

  @Column({ type: DataType.STRING, allowNull: false })
  event_date!: string;

  @Column({ type: DataType.STRING, allowNull: true })
  venue!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  cta!: string | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  attachment!: string | null;

  // Carousel display image, kept separate from the thumbnail/attachment.
  @Column({ type: DataType.TEXT, allowNull: true })
  crousal_image!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  project!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  cta_caption!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  link!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  developer!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  community!: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  city!: string | null;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 1 })
  is_active!: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 1 })
  is_publish!: number;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  is_featured!: boolean;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  is_deleted!: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  created_by!: number;

  @Column({ type: DataType.INTEGER, allowNull: true, defaultValue: null })
  modified_by!: number | null;
}
