import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  BOOK_REPOSITORY,
  IBookRepository,
} from '../../../../../infrastructure/repositories/abstraction/IBookRespository';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import { DeleteBookCommand } from './DeleteBookCommand';
import { DeleteBookResponse } from './DeleteBookResponse';

@CommandHandler(DeleteBookCommand)
export class DeleteBookCommandHandler
  implements ICommandHandler<DeleteBookCommand, DeleteBookResponse>
{
  constructor(
    @Inject(BOOK_REPOSITORY)
    private readonly bookRepository: IBookRepository,
  ) {}

  async execute(command: DeleteBookCommand): Promise<DeleteBookResponse> {
    const deleted = await this.bookRepository.delete(command.id);

    if (!deleted) {
      throw new NotFoundError(`Book ${command.id} was not found.`);
    }

    return DeleteBookResponse.of(command.id, deleted);
  }
}
