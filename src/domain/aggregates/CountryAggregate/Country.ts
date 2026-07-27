import { DomainError } from '@shared/errors/DomainError';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { CityEntity } from './CityEntity';

const NAME_MAX_LENGTH = 255;
const IMAGE_URL_MAX_LENGTH = 2048;

export class Country {
  private constructor(
    private readonly _id: number | null,
    private _name: string,
    private _imageUrl: string,
    private readonly _cities: CityEntity[],
  ) {}

  static create(name: string, imageUrl: string): Country {
    const country = new Country(null, '', '', []);
    country.rename(name);
    country.changeImageUrl(imageUrl);
    return country;
  }

  static rehydrate(
    id: number,
    name: string,
    imageUrl: string,
    cities: CityEntity[],
  ): Country {
    return new Country(id, name, imageUrl, [...cities]);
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

  get cities(): readonly CityEntity[] {
    return [...this._cities];
  }

  rename(name: string): void {
    const next = (name ?? '').trim();

    if (next.length === 0) {
      throw new DomainError('Country name is required.');
    }

    if (next.length > NAME_MAX_LENGTH) {
      throw new DomainError(
        `Country name must be ${NAME_MAX_LENGTH} characters or fewer.`,
      );
    }

    this._name = next;
  }

  changeImageUrl(imageUrl: string): void {
    const next = (imageUrl ?? '').trim();

    if (next.length === 0) {
      throw new DomainError('Country image url is required.');
    }

    if (next.length > IMAGE_URL_MAX_LENGTH) {
      throw new DomainError(
        `Country image url must be ${IMAGE_URL_MAX_LENGTH} characters or fewer.`,
      );
    }

    this._imageUrl = next;
  }

  addCity(name: string, imageUrl: string): CityEntity {
    if (this._id === null) {
      throw new DomainError('Cannot add a city to an unpersisted country.');
    }

    const city = CityEntity.create(name, imageUrl, this._id);

    if (this.hasCityNamed(city.name)) {
      throw new DomainError(`Country already has a city named "${city.name}".`);
    }

    this._cities.push(city);
    return city;
  }

  removeCity(cityId: number): void {
    const index = this._cities.findIndex((city) => city.id === cityId);

    if (index === -1) {
      throw new NotFoundError(`City ${cityId} was not found in this country.`);
    }

    this._cities.splice(index, 1);
  }

  renameCity(cityId: number, name: string): CityEntity {
    const city = this.requireCity(cityId);
    const candidate = (name ?? '').trim();

    // Check uniqueness before mutating — no rollback needed.
    if (this.hasCityNamed(candidate, cityId)) {
      throw new DomainError(`Country already has a city named "${candidate}".`);
    }

    city.rename(name);
    return city;
  }

  changeCityImageUrl(cityId: number, imageUrl: string): CityEntity {
    const city = this.requireCity(cityId);
    city.changeImageUrl(imageUrl);
    return city;
  }

  private requireCity(cityId: number): CityEntity {
    const city = this._cities.find((candidate) => candidate.id === cityId);

    if (!city) {
      throw new NotFoundError(`City ${cityId} was not found in this country.`);
    }

    return city;
  }

  private hasCityNamed(name: string, exceptCityId?: number): boolean {
    const target = name.toLowerCase();

    return this._cities.some(
      (city) => city.id !== exceptCityId && city.name.toLowerCase() === target,
    );
  }
}
