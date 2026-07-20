import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BooksService } from './book.service';
import { Book } from './book.model';
import { BookController } from './book.controller';

@Module({
  imports: [SequelizeModule.forFeature([Book])],
  providers: [BooksService],
  controllers: [BookController]
})
export class BookModule {}