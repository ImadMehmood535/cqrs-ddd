import { DomainError } from '../../../shared/errors/DomainError';

export class Bedroom {
  private constructor(
    private readonly _id: number | null,
    private _name: string,
    private _area: number,
  ) {}

  static create(name: string, area: number): Bedroom {
    const bedroom = new Bedroom(null, '', 0);
    bedroom.setName(name);
    bedroom.setArea(area);
    return bedroom;
  }

  static rehydrate(id: number, name: string, area: number): Bedroom {
    return new Bedroom(id, name, area);
  }

  get id(): number | null {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get area(): number {
    return this._area;
  }

  setName(name: string): void {
    const next = (name ?? '').trim();

    if (next.length === 0) {
      throw new DomainError('Bedroom name is required.');
    }

    this._name = next;
  }

  setArea(size: number): void {
    const value = size ?? 0;

    if (value === 0) {
      throw new DomainError('Bedroom area is must be greater than 0.');
    }

    this._area = value;
  }
}
