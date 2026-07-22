import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  BOOK_QUERIES,
  IBookQueries,
} from '../../../../../infrastructure/queries/abstraction/IBookQueries';
import { GetBooksQuery } from './GetBooksQuery';
import { GetBooksResponse } from './GetBooksResponse';

@QueryHandler(GetBooksQuery)
export class GetBooksQueryHandler
  implements IQueryHandler<GetBooksQuery, GetBooksResponse>
{
  constructor(
    @Inject(BOOK_QUERIES)
    private readonly bookQueries: IBookQueries,
  ) {}

  async execute(): Promise<GetBooksResponse> {
    const books = await this.bookQueries.findAll();
    return GetBooksResponse.from(books);
  }
}
