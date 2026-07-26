import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  EventChanges,
  Event,
} from '../../../../../domain/aggregates/EventAggregate/Event';
import {
  IEventQueries,
  EVENT_QUERIES,
} from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import {
  IMediaLibraryQueries,
  MEDIA_LIBRARY_QUERIES,
} from '../../../../../infrastructure/queries/abstraction/IMediaLibraryQueries';
import {
  EVENT_FORM_SYNC,
  IEventFormSync,
} from '../../../../../infrastructure/repositories/abstraction/IEventFormSync';
import {
  EVENT_REPOSITORY,
  IEventRepository,
  LibraryAssetInput,
} from '../../../../../infrastructure/repositories/abstraction/IEventRepository';
import {
  ATTACHMENT_STORAGE,
  IAttachmentStorage,
} from '../../../../../infrastructure/storage/abstraction/IAttachmentStorage';
import { DomainError } from '../../../../../shared/errors/DomainError';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import {
  toBoolean,
  toIntegerFlag,
} from '../../../../../shared/http/FormValues';
import { EventLibraryFiler } from '../../EventLibraryFiler';
import {
  assertFolderProvided,
  assertSingleSource,
  assertUploadIsImage,
  assertUrlIsImage,
  parseFolderId,
} from '../../EventMediaRules';
import { UpdateEventCommand } from './UpdateEventCommand';
import { UpdateEventResponse } from './UpdateEventResponse';
import { UpdateEventRequest } from './UpdateEventRequest';

@CommandHandler(UpdateEventCommand)
export class UpdateEventCommandHandler implements ICommandHandler<
  UpdateEventCommand,
  UpdateEventResponse
> {
  constructor(
    @Inject(EVENT_REPOSITORY)
    private readonly eventRepository: IEventRepository,
    @Inject(EVENT_QUERIES)
    private readonly eventQueries: IEventQueries,
    @Inject(MEDIA_LIBRARY_QUERIES)
    private readonly mediaLibrary: IMediaLibraryQueries,
    @Inject(EVENT_FORM_SYNC)
    private readonly eventFormSync: IEventFormSync,
    @Inject(ATTACHMENT_STORAGE)
    private readonly attachmentStorage: IAttachmentStorage,
    private readonly libraryFiler: EventLibraryFiler,
  ) {}

  async execute(command: UpdateEventCommand): Promise<UpdateEventResponse> {
    const { eventId, userId, request, attachmentFile, crousalFile } = command;

    const event = await this.eventRepository.findById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found.');
    }

    assertSingleSource(
      attachmentFile !== null,
      Boolean(request.attachment_url),
      'Either attachment from local or library is required.',
    );
    assertSingleSource(
      crousalFile !== null,
      Boolean(
        request.crousal_image_url ||
        request.crousal_attachment_url ||
        request.crousal_image_id,
      ),
      'Either crousal_image from local or library is required.',
    );

    const hasUpload = attachmentFile !== null || crousalFile !== null;
    const folderId = parseFolderId(request.folder_id);
    assertFolderProvided(hasUpload, folderId);

    if (attachmentFile) {
      assertUploadIsImage(
        attachmentFile,
        'Only image files are allowed (JPEG, JPG, PNG).',
      );
    }
    if (crousalFile) {
      assertUploadIsImage(
        crousalFile,
        'Only crousal_image files are allowed (JPEG, JPG, PNG).',
      );
    }
    if (request.attachment_url) {
      assertUrlIsImage(
        request.attachment_url,
        'Only image URLs are allowed (JPEG, JPG, PNG).',
        'Invalid attachment_url format.',
      );
    }

    // On update an explicit empty string clears the carousel image, so the
    // resolution keeps `undefined` ("field absent") distinct from "" ("clear").
    const crousalImageInput = await this.resolveCrousalImageInput(request);
    if (crousalImageInput) {
      assertUrlIsImage(
        crousalImageInput,
        'Only crousal_image URLs are allowed (JPEG, JPG, PNG).',
        'Invalid crousal_image format.',
      );
    }

    const changes = this.buildChanges(request, crousalImageInput);

    if (hasUpload) {
      await this.assertFolderExists(folderId);
    }

    const libraryAssets: LibraryAssetInput[] = [];

    if (request.attachment_url) {
      await this.replaceStoredAttachment(event.attachment);
      changes.attachment = request.attachment_url;
    } else if (attachmentFile) {
      await this.replaceStoredAttachment(event.attachment);
      const filed = await this.libraryFiler.file(
        attachmentFile,
        folderId,
        'event',
      );
      changes.attachment = filed.location;
      libraryAssets.push(filed.asset);
    }

    if (crousalFile) {
      const filed = await this.libraryFiler.file(
        crousalFile,
        folderId,
        'event_crousal',
      );
      changes.crousalImage = filed.location;
      libraryAssets.push(filed.asset);
    }

    event.apply(changes, userId);
    await this.eventRepository.update(event, libraryAssets);

    await this.syncLinkedForm(command, event, changes);

    const updated = await this.eventQueries.findUpdatedById(eventId);
    if (!updated) {
      throw new NotFoundError('Event not found.');
    }

    return UpdateEventResponse.from(updated);
  }

  /**
   * Resolves the carousel image URL from the URL field, the legacy alias, or a
   * library asset id. `undefined` means "leave the current image alone"; an
   * empty string means "clear it".
   */
  private async resolveCrousalImageInput(
    request: UpdateEventRequest,
  ): Promise<string | null | undefined> {
    if (request.crousal_image_url !== undefined) {
      return request.crousal_image_url;
    }
    if (request.crousal_attachment_url !== undefined) {
      return request.crousal_attachment_url;
    }

    if (request.crousal_image_id) {
      const assetId = parseInt(String(request.crousal_image_id), 10);
      if (!Number.isNaN(assetId) && assetId > 0) {
        const path = await this.mediaLibrary.findAssetPathById(assetId);
        if (!path) {
          throw new DomainError('Invalid crousal_image_id.');
        }
        return path;
      }
    }

    return undefined;
  }

  /**
   * Maps present request fields onto the aggregate. A field left out is omitted
   * so the update never overwrites what the caller did not send.
   */
  private buildChanges(
    request: UpdateEventRequest,
    crousalImageInput: string | null | undefined,
  ): EventChanges {
    const changes: EventChanges = {};

    if (request.event_name !== undefined)
      changes.eventName = request.event_name;
    if (request.start_time !== undefined)
      changes.startTime = request.start_time;
    if (request.event_date !== undefined)
      changes.eventDate = request.event_date;
    if (request.venue !== undefined) changes.venue = request.venue;
    if (request.cta !== undefined) changes.cta = request.cta;
    if (request.cta_caption !== undefined)
      changes.ctaCaption = request.cta_caption;
    if (request.project !== undefined) changes.project = request.project;
    if (request.link !== undefined) changes.link = request.link;
    if (request.developer !== undefined) changes.developer = request.developer;
    if (request.community !== undefined) changes.community = request.community;
    if (request.city !== undefined) changes.city = request.city;
    if (request.is_active !== undefined)
      changes.isActive = toIntegerFlag(request.is_active);
    if (request.is_publish !== undefined)
      changes.isPublish = toIntegerFlag(request.is_publish);
    if (request.is_featured !== undefined)
      changes.isFeatured = toBoolean(request.is_featured);

    // A resolved carousel URL wins; an uploaded carousel file is applied later.
    if (crousalImageInput !== undefined) {
      changes.crousalImage = crousalImageInput || null;
    }

    return changes;
  }

  private async replaceStoredAttachment(
    currentAttachment: string | null,
  ): Promise<void> {
    if (currentAttachment) {
      await this.attachmentStorage.deleteByUrl(currentAttachment);
    }
  }

  private async assertFolderExists(folderId: number): Promise<void> {
    if (!(await this.mediaLibrary.folderExists(folderId))) {
      throw new DomainError('Folder does not exist.');
    }
  }

  /**
   * Keeps the linked RSVP form in step: its status follows the event's, and its
   * link follows the event's CTA. Both mirror the legacy post-commit syncs.
   */
  private async syncLinkedForm(
    command: UpdateEventCommand,
    event: Event,
    changes: EventChanges,
  ): Promise<void> {
    const { eventId, userId, request } = command;

    if (request.is_active !== undefined || request.is_publish !== undefined) {
      await this.eventFormSync.applyEventStatus(eventId, {
        isActive: event.isActive,
        isPublish: event.isPublish,
        modifiedBy: userId,
      });
    }

    if (request.cta !== undefined) {
      await this.eventFormSync.pointLinkAtEventCta(
        eventId,
        changes.cta,
        userId,
      );
    }
  }
}
