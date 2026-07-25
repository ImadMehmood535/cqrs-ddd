import { DomainError } from '../../../shared/errors/DomainError';

const NAME_MAX_LENGTH = 255;

export class Amenity {
  private constructor(
    private readonly _id: number | null,
    private _name: string,
    private _images: string,
  ) {}

  static create(name: string, images: string): Amenity {
    const amenity = new Amenity(null, '', '');
    amenity.changeName(name);
    amenity.changeImages(images);
    return amenity;
  }

  static rehydrate(id: number, name: string, images: string): Amenity {
    return new Amenity(id, name, images);
  }

  get id(): number | null {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get images(): string {
    return this._images;
  }

  changeName(name: string): void {
    const next = (name ?? '').trim();

    if (next.length === 0) {
      throw new DomainError('Name is required');
    }

    if (next.length > NAME_MAX_LENGTH) {
      throw new DomainError(
        `Amenity name must be ${NAME_MAX_LENGTH} characters or fewer.`,
      );
    }

    this._name = next;
  }

  changeImages(images: string): void {
    const next = (images ?? '').trim();

    if (next.length === 0) {
      throw new DomainError('Image is required');
    }

    this._images = next;
  }
}
