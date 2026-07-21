import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  BOOK_REPOSITORY,
  IBookRepository,
} from '../../../../../domain/aggregates/BookAggregate/IBookRepository';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import { GetBookQuery } from './GetBookQuery';
import { GetBookResponse } from './GetBookResponse';

@QueryHandler(GetBookQuery)
export class GetBookQueryHandler implements IQueryHandler<
  GetBookQuery,
  GetBookResponse
> {
  constructor(
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
  ) {}

  async execute(query: GetBookQuery): Promise<GetBookResponse> {
    const book = await this.bookRepository.findById(query.id);

    if (!book) {
      throw new NotFoundError(`Book ${query.id} was not found.`);
    }

    return GetBookResponse.fromDomain(book);
  }
}
