import { DomainError } from '@shared/errors/DomainError';

const NAME_MAX_LENGTH = 255;

export interface DeveloperProps {
  name: string;
  bio: string | null;
  images: string[];
  featured: boolean;
  isActive: boolean;
}

export class Developer {
  private constructor(
    private readonly _id: number | null,
    private _name: string,
    private _bio: string | null,
    private _images: string[],
    private _featured: boolean,
    private _isActive: boolean,
  ) {}

  static create(props: DeveloperProps): Developer {
    const developer = new Developer(null, '', null, [], false, true);
    developer.apply(props);
    return developer;
  }

  static rehydrate(id: number, props: DeveloperProps): Developer {
    return new Developer(
      id,
      props.name,
      props.bio,
      [...props.images],
      props.featured,
      props.isActive,
    );
  }

  get id(): number | null {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get bio(): string | null {
    return this._bio;
  }

  get images(): string[] {
    return [...this._images];
  }

  get featured(): boolean {
    return this._featured;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  update(props: DeveloperProps): void {
    this.apply(props);
  }

  private apply(props: DeveloperProps): void {
    this.setName(props.name);
    this._bio = props.bio;
    this._images = [...props.images];
    this._featured = props.featured;
    this._isActive = props.isActive;
  }

  private setName(name: string): void {
    const next = (name ?? '').trim();

    if (next.length === 0) {
      throw new DomainError('Developer name is required.');
    }

    if (next.length > NAME_MAX_LENGTH) {
      throw new DomainError(
        `Developer name must be ${NAME_MAX_LENGTH} characters or fewer.`,
      );
    }

    this._name = next;
  }
}
