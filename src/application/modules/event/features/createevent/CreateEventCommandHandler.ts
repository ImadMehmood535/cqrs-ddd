import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  assertEventIsComplete,
  Event,
} from '../../../../../domain/aggregates/EventAggregate/Event';
import {
  INotificationSender,
  NOTIFICATION_SENDER,
} from '../../../../../infrastructure/http/abstraction/INotificationSender';
import {
  IMediaLibraryQueries,
  MEDIA_LIBRARY_QUERIES,
} from '../../../../../infrastructure/queries/abstraction/IMediaLibraryQueries';
import {
  EVENT_REPOSITORY,
  IEventRepository,
  LibraryAssetInput,
} from '../../../../../infrastructure/repositories/abstraction/IEventRepository';
import { DomainError } from '../../../../../shared/errors/DomainError';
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
import { CreateEventCommand } from './CreateEventCommand';
import { CreateEventResponse } from './CreateEventResponse';

@CommandHandler(CreateEventCommand)
export class CreateEventCommandHandler implements ICommandHandler<
  CreateEventCommand,
  CreateEventResponse
> {
  constructor(
    @Inject(EVENT_REPOSITORY)
    private readonly eventRepository: IEventRepository,
    @Inject(MEDIA_LIBRARY_QUERIES)
    private readonly mediaLibrary: IMediaLibraryQueries,
    @Inject(NOTIFICATION_SENDER)
    private readonly notifications: INotificationSender,
    private readonly libraryFiler: EventLibraryFiler,
  ) {}

  async execute(command: CreateEventCommand): Promise<CreateEventResponse> {
    const { request, attachmentFile, crousalFile } = command;

    // Required fields are rejected first, ahead of any media validation.
    assertEventIsComplete({
      eventName: request.event_name,
      startTime: request.start_time,
      eventDate: request.event_date,
    });

    // A file may come from an upload or the library, never both.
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

    const crousalImageUrl = await this.resolveCrousalImageUrl(command);
    if (crousalImageUrl) {
      assertUrlIsImage(
        crousalImageUrl,
        'Only crousal_image URLs are allowed (JPEG, JPG, PNG).',
        'Invalid crousal_image format.',
      );
    }

    // Any uploaded file has to land in a folder that exists.
    if (hasUpload) {
      await this.assertFolderExists(folderId);
    }

    const libraryAssets: LibraryAssetInput[] = [];
    let attachment: string | null = null;
    let crousalImage: string | null = null;

    // Precedence mirrors the legacy handler: a URL beats an upload for both the
    // attachment and the carousel image. The attachment is filed before the
    // carousel image so their library rows keep the same order.
    if (request.attachment_url) {
      attachment = request.attachment_url;
    } else if (attachmentFile) {
      const filed = await this.libraryFiler.file(
        attachmentFile,
        folderId,
        'event',
      );
      attachment = filed.location;
      libraryAssets.push(filed.asset);
    }

    if (crousalImageUrl) {
      crousalImage = crousalImageUrl;
    } else if (crousalFile) {
      const filed = await this.libraryFiler.file(
        crousalFile,
        folderId,
        'event_crousal',
      );
      crousalImage = filed.location;
      libraryAssets.push(filed.asset);
    }

    const event = Event.create({
      eventName: request.event_name,
      startTime: request.start_time,
      eventDate: request.event_date,
      venue: request.venue,
      cta: request.cta,
      ctaCaption: request.cta_caption,
      project: request.project,
      link: request.link,
      developer: request.developer,
      community: request.community,
      city: request.city,
      attachment,
      crousalImage,
      isActive: toIntegerFlag(request.is_active),
      isPublish: toIntegerFlag(request.is_publish),
      isFeatured: toBoolean(request.is_featured),
      createdBy: command.userId,
    });

    const saved = await this.eventRepository.create(event, libraryAssets);

    this.announce(saved.id, saved.event_name);

    return CreateEventResponse.from(saved);
  }

  /**
   * Resolves the carousel image URL from the URL field, the legacy alias, or a
   * library asset id, in that order.
   */
  private async resolveCrousalImageUrl(
    command: CreateEventCommand,
  ): Promise<string | null> {
    const { request } = command;
    const directUrl =
      request.crousal_image_url || request.crousal_attachment_url || null;
    if (directUrl) return directUrl;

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

    return null;
  }

  private async assertFolderExists(folderId: number): Promise<void> {
    if (!(await this.mediaLibrary.folderExists(folderId))) {
      throw new DomainError('Folder does not exist.');
    }
  }

  /**
   * Fire-and-forget push, exactly as the legacy handler did: a notification
   * failure must never fail the create.
   */
  private announce(eventId: number, eventName: string): void {
    const isProduction = process.env.NODE_ENV === 'production';

    void this.notifications
      .send({
        userId: null,
        title: eventName,
        message: 'A new event has been created',
        type: 'event',
        slugId: eventId,
        deviceTypes: isProduction ? ['invespy_user'] : ['dev_invespy_all'],
      })
      .catch(() => {
        // Swallowed on purpose.
      });
  }
}
