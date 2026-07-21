import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { BookModel } from '../../../domain/aggregates/BookAggregate/BookModel';
import {
  BookReadModel,
  IBookQueries,
} from '../../../domain/aggregates/BookAggregate/IBookQueries';

@Injectable()
export class BookQueries implements IBookQueries {
  constructor(
    @InjectModel(BookModel)
    private readonly bookModel: typeof BookModel,
  ) {}

  async findAll(): Promise<BookReadModel[]> {
    return this.bookModel.findAll({
      attributes: ['id', 'title'],
      raw: true,
    }) as unknown as Promise<BookReadModel[]>;
  }

  async findById(id: number): Promise<BookReadModel | null> {
    return this.bookModel.findOne({
      attributes: ['id', 'title'],
      where: { id },
      raw: true,
    }) as unknown as Promise<BookReadModel | null>;
  }
}
