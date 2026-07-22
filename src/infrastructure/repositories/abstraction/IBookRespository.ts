import { Book } from "../../../domain/aggregates/BookAggregate/Book";

export const BOOK_REPOSITORY = Symbol('BOOK_REPOSITORY');

export interface IBookRepository {
  save(book: Book): Promise<Book>;
  delete(id: number): Promise<boolean>;
}
