export const BOOK_QUERIES = Symbol('BOOK_QUERIES');

export interface BookReadModel {
  id: number;
  title: string;
}

export interface IBookQueries {
  findAll(): Promise<BookReadModel[]>;
  findById(id: number): Promise<BookReadModel | null>;
}
