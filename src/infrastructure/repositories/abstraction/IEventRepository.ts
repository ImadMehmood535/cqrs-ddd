import { Event } from '../../../domain/aggregates/EventAggregate/Event';
import { EventRecord } from '../../queries/abstraction/IEventQueries';

export const EVENT_REPOSITORY = Symbol('EVENT_REPOSITORY');

/** An uploaded file to register in the media library alongside the event. */
export interface LibraryAssetInput {
  path: string;
  filename: string;
  size: number;
  folderId: number;
}

/**
 * Writes are atomic across the event and the media library, so a failure never
 * leaves a library entry pointing at an event that was not saved.
 */
export interface IEventRepository {
  findById(id: string): Promise<Event | null>;

  /** Returns the stored row, which is what the create endpoint responds with. */
  create(
    event: Event,
    libraryAssets?: LibraryAssetInput[],
  ): Promise<EventRecord>;

  update(event: Event, libraryAssets?: LibraryAssetInput[]): Promise<void>;

  /** Flags the given events as deleted, returning how many rows changed. */
  softDeleteMany(ids: (string | number)[], modifiedBy: number): Promise<number>;
}
