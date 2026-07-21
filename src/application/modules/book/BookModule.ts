import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { BookPersistenceModule } from '../../../infrastructure/persistence/BookPersistenceModule';
import { CreateBookCommandHandler } from './features/createbook/CreateBookCommandHandler';
import { DeleteBookCommandHandler } from './features/deletebook/DeleteBookCommandHandler';
import { GetBookQueryHandler } from './features/getbook/GetBookQueryHandler';
import { GetBooksQueryHandler } from './features/getbooks/GetBooksQueryHandler';

@Module({
  imports: [CqrsModule, BookPersistenceModule],
  providers: [
    CreateBookCommandHandler,
    DeleteBookCommandHandler,
    GetBookQueryHandler,
    GetBooksQueryHandler,
  ],
  exports: [CqrsModule],
})
export class BookModule {}
