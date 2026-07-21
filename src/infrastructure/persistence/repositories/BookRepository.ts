import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Book } from '../../../domain/aggregates/BookAggregate/Book';
import { IBookRepository } from '../../../domain/aggregates/BookAggregate/IBookRepository';
import { BookModel } from '../../../domain/aggregates/BookAggregate/BookModel';

@Injectable()
export class BookRepository implements IBookRepository {
  constructor(
    @InjectModel(BookModel)
    private readonly bookModel: typeof BookModel,
  ) {}

  async save(book: Book): Promise<Book> {
    if (book.id === null) {
      const created = await this.bookModel.create({ title: book.title });
      return Book.rehydrate(created.id as number, created.title);
    }

    await this.bookModel.update(
      { title: book.title },
      { where: { id: book.id } },
    );

    return book;
  }

  async delete(id: number): Promise<boolean> {
    const destroyed = await this.bookModel.destroy({ where: { id } });
    return destroyed > 0;
  }
}
