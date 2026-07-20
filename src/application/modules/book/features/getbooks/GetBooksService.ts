import { Inject, Injectable } from '@nestjs/common';
import {
  BOOK_REPOSITORY,
  IBookRepository,
} from '../../../../../domain/aggregates/BookAggregate/IBookRepository';
import { GetBooksResponse } from './GetBooksResponse';

@Injectable()
export class GetBooksService {
  constructor(
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
  ) {}

  async handle(): Promise<GetBooksResponse> {
    const books = await this.bookRepository.findAll();
    return GetBooksResponse.fromDomain(books);
  }
}
