import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BOOK_REPOSITORY } from '../../domain/aggregates/BookAggregate/IBookRepository';
import { BookModel } from '../../domain/aggregates/BookAggregate/BookModel';
import { BookRepository } from './repositories/BookRepository';

@Module({
  imports: [SequelizeModule.forFeature([BookModel])],
  providers: [{ provide: BOOK_REPOSITORY, useClass: BookRepository }],
  exports: [BOOK_REPOSITORY],
})
export class BookPersistenceModule {}
