import { Inject, Injectable } from '@nestjs/common';
import {
  BOOK_REPOSITORY,
  IBookRepository,
} from '../../../../../domain/aggregates/BookAggregate/IBookRepository';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import { GetBookRequest } from './GetBookRequest';
import { GetBookResponse } from './GetBookResponse';

@Injectable()
export class GetBookService {
  constructor(
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
  ) {}

  async handle(request: GetBookRequest): Promise<GetBookResponse> {
    const book = await this.bookRepository.findById(request.id);

    if (!book) {
      throw new NotFoundError(`Book ${request.id} was not found.`);
    }

    return GetBookResponse.fromDomain(book);
  }
}
