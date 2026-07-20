import { Inject, Injectable } from '@nestjs/common';
import {
  BOOK_REPOSITORY,
  IBookRepository,
} from '../../../../../domain/aggregates/BookAggregate/IBookRepository';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import { DeleteBookRequest } from './DeleteBookRequest';
import { DeleteBookResponse } from './DeleteBookResponse';

@Injectable()
export class DeleteBookService {
  constructor(
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
  ) {}

  async handle(request: DeleteBookRequest): Promise<DeleteBookResponse> {
    const deleted = await this.bookRepository.delete(request.id);

    if (!deleted) {
      throw new NotFoundError(`Book ${request.id} was not found.`);
    }

    return DeleteBookResponse.of(request.id, deleted);
  }
}
