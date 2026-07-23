import { DomainError } from '@shared/errors/DomainError';

const NAME_MAX_LENGTH = 255;
const IMAGE_URL_MAX_LENGTH = 2048;

export class CityEntity {
  private constructor(
    private readonly _id: number | null,
    private _name: string,
    private _imageUrl: string,
    private readonly _countryId: number,
  ) {}

  static create(name: string, imageUrl: string, countryId: number): CityEntity {
    const city = new CityEntity(null, '', '', countryId);
    city.rename(name);
    city.changeImageUrl(imageUrl);
    return city;
  }

  static rehydrate(
    id: number,
    name: string,
    imageUrl: string,
    countryId: number,
  ): CityEntity {
    return new CityEntity(id, name, imageUrl, countryId);
  }

  get id(): number | null {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get imageUrl(): string {
    return this._imageUrl;
  }

  get countryId(): number {
    return this._countryId;
  }

  rename(name: string): void {
    const next = (name ?? '').trim();

    if (next.length === 0) {
      throw new DomainError('City name is required.');
    }

    if (next.length > NAME_MAX_LENGTH) {
      throw new DomainError(
        `City name must be ${NAME_MAX_LENGTH} characters or fewer.`,
      );
    }

    this._name = next;
  }

  changeImageUrl(imageUrl: string): void {
    const next = (imageUrl ?? '').trim();

    if (next.length === 0) {
      throw new DomainError('City image url is required.');
    }

    if (next.length > IMAGE_URL_MAX_LENGTH) {
      throw new DomainError(
        `City image url must be ${IMAGE_URL_MAX_LENGTH} characters or fewer.`,
      );
    }

    this._imageUrl = next;
  }
}
