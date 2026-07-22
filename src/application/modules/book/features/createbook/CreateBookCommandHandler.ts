import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Book } from '../../../../../domain/aggregates/BookAggregate/Book';
import {
  BOOK_REPOSITORY,
  IBookRepository,
} from '../../../../../infrastructure/repositories/abstraction/IBookRespository';
import { CreateBookCommand } from './CreateBookCommand';
import { CreateBookResponse } from './CreateBookResponse';

@CommandHandler(CreateBookCommand)
export class CreateBookCommandHandler
  implements ICommandHandler<CreateBookCommand, CreateBookResponse>
{
  constructor(
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
  ) {}

  async execute(command: CreateBookCommand): Promise<CreateBookResponse> {
    const book = Book.create(command.title);
    const saved = await this.bookRepository.save(book);
    return CreateBookResponse.fromDomain(saved);
  }
}
