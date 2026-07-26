import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { EventFormModel } from '../../domain/aggregates/EventFormAggregate/EventFormModel';
import {
  EventStatusChange,
  IEventFormSync,
} from './abstraction/IEventFormSync';

const DEFAULT_WEB_ORIGIN = 'https://invespy.io/';

@Injectable()
export class EventFormSync implements IEventFormSync {
  constructor(
    @InjectModel(EventFormModel)
    private readonly eventFormModel: typeof EventFormModel,
    private readonly config: ConfigService,
  ) {}

  async applyEventStatus(
    eventId: string | number,
    change: EventStatusChange,
  ): Promise<void> {
    const form = await this.findLiveForm(eventId);
    if (!form) return;

    const update: Partial<EventFormModel> = {
      modified_by: change.modifiedBy ?? null,
    };

    // A deleted event deletes its form, but reactivating an event never brings a
    // deleted form back.
    if (change.isDeleted === 1) update.is_deleted = 1;
    if (change.isActive !== undefined) update.is_active = change.isActive;
    if (change.isPublish !== undefined) update.is_publish = change.isPublish;

    await form.update(update);
  }

  async softDeleteForEvents(
    eventIds: (string | number)[],
    modifiedBy: number | null,
  ): Promise<void> {
    if (!eventIds.length) return;

    await this.eventFormModel.update(
      { is_deleted: 1, modified_by: modifiedBy ?? null },
      { where: { event_id: { [Op.in]: eventIds }, is_deleted: 0 } },
    );
  }

  async pointLinkAtEventCta(
    eventId: string | number,
    cta: string | null | undefined,
    modifiedBy: number | null,
  ): Promise<void> {
    const form = await this.findLiveForm(eventId);
    if (!form) return;

    await form.update({
      link: cta || this.buildFormUrl(form.slug),
      modified_by: modifiedBy ?? null,
    });
  }

  private findLiveForm(
    eventId: string | number,
  ): Promise<EventFormModel | null> {
    return this.eventFormModel.findOne({
      where: { event_id: eventId, is_deleted: 0 },
    });
  }

  private buildFormUrl(slug: string): string {
    const base = this.config
      .get<string>('WEB_LINK', DEFAULT_WEB_ORIGIN)
      .replace(/\/$/, '');

    return `${base}/events/${slug}`;
  }
}
