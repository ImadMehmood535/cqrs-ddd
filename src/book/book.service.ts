import { Injectable } from '@nestjs/common';
import { InjectModel } from "@nestjs/sequelize";
import { Book } from "./book.model";
import { Sequelize } from "sequelize-typescript";

@Injectable()
export class BooksService {
  constructor(
    @InjectModel(Book)
    private bookModel: typeof Book,
    private sequelize: Sequelize,
  ) {}

  async createBook(book: Partial<Book>): Promise<Book> {
    return this.bookModel.create(book);
  }

  async findAll(): Promise<Book[]> {
    return this.bookModel.findAll();
  }

  async findOne(id: number): Promise<Book | null> {
    return this.bookModel.findOne({
      where: {
        id,
      },
    });
  }

  async deleteBook(id: number): Promise<number> {
    return this.bookModel.destroy({ where: { id } });
  }
}
