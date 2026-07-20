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
      return this.toDomain(created);
    }

    await this.bookModel.update(
      { title: book.title },
      { where: { id: book.id } },
    );

    return book;
  }

  async findAll(): Promise<Book[]> {
    const rows = await this.bookModel.findAll();
    return rows.map((row) => this.toDomain(row));
  }

  async findById(id: number): Promise<Book | null> {
    const row = await this.bookModel.findOne({ where: { id } });
    return row ? this.toDomain(row) : null;
  }

  async delete(id: number): Promise<boolean> {
    const destroyed = await this.bookModel.destroy({ where: { id } });
    return destroyed > 0;
  }

  private toDomain(model: BookModel): Book {
    return Book.rehydrate(model.id as number, model.title);
  }
}
