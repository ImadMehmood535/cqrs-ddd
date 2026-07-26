import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { literal, Op, WhereOptions } from 'sequelize';
import { EventModel } from '../../domain/aggregates/EventAggregate/EventModel';
import {
  AdminEventListCriteria,
  DropdownCriteria,
  EventDateRange,
  EventDetailRecord,
  EventDropdownPage,
  EventPage,
  EventRecord,
  IEventQueries,
  UpdatedEventRecord,
} from './abstraction/IEventQueries';

// Column lists the single-event reads select. `is_featured` is absent from both
// and `is_publish` from the post-update read; that is the existing contract.
const DETAIL_ATTRIBUTES = [
  'id',
  'event_name',
  'start_time',
  'venue',
  'cta',
  'cta_caption',
  'project',
  'link',
  'developer',
  'community',
  'city',
  'event_date',
  'attachment',
  'crousal_image',
  'is_active',
  'is_publish',
  'is_deleted',
  'created_by',
  'modified_by',
  'createdAt',
  'updatedAt',
];

const UPDATED_ATTRIBUTES = DETAIL_ATTRIBUTES.filter(
  (attribute) => attribute !== 'is_publish',
);

const LIVE_EVENT_WHERE = {
  is_deleted: 0,
  is_active: 1,
  is_publish: 1,
};

@Injectable()
export class EventQueries implements IEventQueries {
  constructor(
    @InjectModel(EventModel)
    private readonly eventModel: typeof EventModel,
  ) {}

  async listForAdmin(criteria: AdminEventListCriteria): Promise<EventPage> {
    const baseWhere: WhereOptions = {
      is_deleted: 0,
      ...this.buildSearchCondition(criteria.search),
    };

    const [paged, totalActive, totalInactive, totalDraft] = await Promise.all([
      this.eventModel.findAndCountAll({
        where: baseWhere,
        limit: criteria.limit,
        offset: criteria.offset,
        // Latest events first.
        order: [
          ['event_date', 'DESC'],
          ['start_time', 'DESC'],
        ],
        raw: true,
      }),
      this.eventModel.count({
        where: { ...baseWhere, is_active: 1, is_publish: 1 },
      }),
      this.eventModel.count({ where: { ...baseWhere, is_active: 0 } }),
      this.eventModel.count({ where: { ...baseWhere, is_publish: 0 } }),
    ]);

    return {
      records: paged.rows as unknown as EventRecord[],
      totalRecords: paged.count,
      totalActive,
      totalInactive,
      totalDraft,
    };
  }

  async listForDropdown(
    criteria: DropdownCriteria,
  ): Promise<EventDropdownPage> {
    // Built as one literal so the Op.and symbol key type-checks; the subquery
    // hides events that already have a live RSVP form.
    const where: WhereOptions = {
      is_deleted: 0,
      ...(criteria.search
        ? { event_name: { [Op.iLike]: `%${criteria.search}%` } }
        : {}),
      ...(criteria.excludeWithForm
        ? {
            [Op.and]: [
              literal(
                `NOT EXISTS (SELECT 1 FROM tbl_event_forms AS ef WHERE ef.event_id = "Event"."id" AND ef.is_deleted = 0)`,
              ),
            ],
          }
        : {}),
    };

    const { count, rows } = await this.eventModel.findAndCountAll({
      where,
      attributes: ['id', 'event_name'],
      limit: criteria.limit,
      offset: criteria.offset,
      order: [['event_name', 'ASC']],
      raw: true,
      subQuery: false,
    });

    return {
      records: rows as unknown as EventDropdownPage['records'],
      totalRecords: count,
    };
  }

  async listPublished(range?: EventDateRange): Promise<EventRecord[]> {
    // `event_date` is a text column, so the bounds are compared through DATE().
    // Both values are re-formatted timestamps, never raw query input.
    const where: WhereOptions = range
      ? {
          ...LIVE_EVENT_WHERE,
          [Op.and]: [
            literal(`DATE(event_date) >= '${range.from}'`),
            literal(`DATE(event_date) <= '${range.to}'`),
          ],
        }
      : { ...LIVE_EVENT_WHERE };

    const records = await this.eventModel.findAll({
      where,
      order: [
        ['is_featured', 'DESC'],
        ['event_date', 'DESC'],
        ['start_time', 'DESC'],
      ],
      raw: true,
    });

    return records as unknown as EventRecord[];
  }

  async listPublishedByDeveloper(
    developerName: string,
  ): Promise<EventRecord[]> {
    const records = await this.eventModel.findAll({
      where: {
        developer: { [Op.iLike]: developerName },
        ...LIVE_EVENT_WHERE,
      },
      order: [
        ['event_date', 'ASC'],
        ['start_time', 'ASC'],
      ],
      raw: true,
    });

    return records as unknown as EventRecord[];
  }

  async findDetailById(id: string): Promise<EventDetailRecord | null> {
    const record = await this.eventModel.findOne({
      where: { id, is_deleted: 0 },
      attributes: DETAIL_ATTRIBUTES,
      raw: true,
    });

    return record as unknown as EventDetailRecord | null;
  }

  async findUpdatedById(id: string): Promise<UpdatedEventRecord | null> {
    const record = await this.eventModel.findOne({
      where: { id, is_deleted: 0 },
      attributes: UPDATED_ATTRIBUTES,
      raw: true,
    });

    return record as unknown as UpdatedEventRecord | null;
  }

  private buildSearchCondition(search: string): WhereOptions {
    if (!search) return {};

    const pattern = `%${search}%`;
    return {
      [Op.or]: [
        { event_name: { [Op.iLike]: pattern } },
        { project: { [Op.iLike]: pattern } },
        { developer: { [Op.iLike]: pattern } },
        { community: { [Op.iLike]: pattern } },
        { city: { [Op.iLike]: pattern } },
      ],
    };
  }
}
