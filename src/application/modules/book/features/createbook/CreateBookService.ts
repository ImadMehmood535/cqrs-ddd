import { Inject, Injectable } from '@nestjs/common';
import { Book } from '../../../../../domain/aggregates/BookAggregate/Book';
import {
  BOOK_REPOSITORY,
  IBookRepository,
} from '../../../../../domain/aggregates/BookAggregate/IBookRepository';
import { CreateBookRequest } from './CreateBookRequest';
import { CreateBookResponse } from './CreateBookResponse';

@Injectable()
export class CreateBookService {
  constructor(
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
  ) {}

  async handle(request: CreateBookRequest): Promise<CreateBookResponse> {
    const book = Book.create(request.title);
    const saved = await this.bookRepository.save(book);
    return CreateBookResponse.fromDomain(saved);
  }
}
