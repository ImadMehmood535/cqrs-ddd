import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
} from "@nestjs/common";
import { BooksService } from "./book.service";
import { Book } from "./book.model";

@Controller('book')
export class BookController {
  constructor(private readonly bookService: BooksService) {}

  @Post()
  async createBook(@Body() createBookDto: Partial<Book>): Promise<Book> {
    return this.bookService.createBook(createBookDto);
  }

  @Get()
  async findAll(): Promise<Book[]> {
    return this.bookService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<Book | null> {
    return this.bookService.findOne(id);
  }

  @Delete(':id')
  async deleteBook(@Param('id') id: number): Promise<number> {
    return this.bookService.deleteBook(id);
  }
}
