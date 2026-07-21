import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BOOK_QUERIES } from '../../domain/aggregates/BookAggregate/IBookQueries';
import { BOOK_REPOSITORY } from '../../domain/aggregates/BookAggregate/IBookRepository';
import { BookModel } from '../../domain/aggregates/BookAggregate/BookModel';
import { BookQueries } from './queries/BookQueries';
import { BookRepository } from './repositories/BookRepository';

@Module({
  imports: [SequelizeModule.forFeature([BookModel])],
  providers: [
    { provide: BOOK_REPOSITORY, useClass: BookRepository },
    { provide: BOOK_QUERIES, useClass: BookQueries },
  ],
  exports: [BOOK_REPOSITORY, BOOK_QUERIES],
})
export class BookPersistenceModule {}
