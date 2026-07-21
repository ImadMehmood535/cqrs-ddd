import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  BOOK_REPOSITORY,
  IBookRepository,
} from '../../../../../domain/aggregates/BookAggregate/IBookRepository';
import { GetBooksQuery } from './GetBooksQuery';
import { GetBooksResponse } from './GetBooksResponse';

@QueryHandler(GetBooksQuery)
export class GetBooksQueryHandler implements IQueryHandler<
  GetBooksQuery,
  GetBooksResponse
> {
  constructor(
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
  ) {}

  async execute(): Promise<GetBooksResponse> {
    const books = await this.bookRepository.findAll();
    return GetBooksResponse.fromDomain(books);
  }
}
