import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  BOOK_QUERIES,
  IBookQueries,
} from '../../../../../infrastructure/queries/abstraction/IBookQueries';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import { GetBookQuery } from './GetBookQuery';
import { GetBookResponse } from './GetBookResponse';

@QueryHandler(GetBookQuery)
export class GetBookQueryHandler
  implements IQueryHandler<GetBookQuery, GetBookResponse>
{
  constructor(
    @Inject(BOOK_QUERIES)
    private readonly bookQueries: IBookQueries,
  ) {}

  async execute(query: GetBookQuery): Promise<GetBookResponse> {
    const book = await this.bookQueries.findById(query.id);

    if (!book) {
      throw new NotFoundError(`Book ${query.id} was not found.`);
    }

    return GetBookResponse.from(book);
  }
}
