import { Module } from '@nestjs/common';
import { BookPersistenceModule } from '../../../infrastructure/persistence/BookPersistenceModule';
import { CreateBookService } from './features/createbook/CreateBookService';
import { DeleteBookService } from './features/deletebook/DeleteBookService';
import { GetBookService } from './features/getbook/GetBookService';
import { GetBooksService } from './features/getbooks/GetBooksService';

@Module({
  imports: [BookPersistenceModule],
  providers: [
    CreateBookService,
    GetBooksService,
    GetBookService,
    DeleteBookService,
  ],
  exports: [
    CreateBookService,
    GetBooksService,
    GetBookService,
    DeleteBookService,
  ],
})
export class BookModule {}
