import { Column, DataType, Model, Table } from 'sequelize-typescript';

/**
 * RSVP form configuration, one per event. Events only touch it to keep it in
 * step with the event it hangs off: deleting or unpublishing an event does the
 * same to its form, and changing an event's CTA repoints the form's link.
 */
@Table({
  tableName: 'tbl_event_forms',
  modelName: 'EventForm',
  timestamps: true,
})
export class EventFormModel extends Model {
  @Column({ type: DataType.INTEGER, allowNull: false, unique: true })
  event_id!: number;

  @Column({ type: DataType.STRING, allowNull: false })
  form_name!: string;

  @Column({ type: DataType.STRING, allowNull: true })
  form_title!: string | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  form_description!: string | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  form_image!: string | null;

  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  slug!: string;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 1 })
  is_active!: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 1 })
  is_publish!: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  is_deleted!: number;

  @Column({ type: DataType.STRING, allowNull: true })
  link!: string | null;

  @Column({ type: DataType.INTEGER, allowNull: false })
  created_by!: number;

  @Column({ type: DataType.INTEGER, allowNull: true, defaultValue: null })
  modified_by!: number | null;
}
