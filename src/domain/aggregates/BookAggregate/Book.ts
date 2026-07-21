import { DomainError } from '../../../shared/errors/DomainError';

const TITLE_MAX_LENGTH = 255;

export class Book {
  private constructor(
    private readonly _id: number | null,
    private _title: string,
  ) {}

  static create(title: string): Book {
    const book = new Book(null, '');
    book.changeTitle(title);
    return book;
  }

  static rehydrate(id: number, title: string): Book {
    return new Book(id, title);
  }

  get id(): number | null {
    return this._id;
  }

  get title(): string {
    return this._title;
  }

  changeTitle(title: string): void {
    if (typeof title !== 'string') {
      throw new DomainError('Book title is required.');
    }

    const next = title.trim();

    if (next.length === 0) {
      throw new DomainError('Book title is required.');
    }

    if (next.length > TITLE_MAX_LENGTH) {
      throw new DomainError(
        `Book title must be ${TITLE_MAX_LENGTH} characters or fewer.`,
      );
    }

    this._title = next;
  }
}
