import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateBookRequest } from '../../application/modules/book/features/createbook/CreateBookRequest';
import { CreateBookResponse } from '../../application/modules/book/features/createbook/CreateBookResponse';
import { CreateBookService } from '../../application/modules/book/features/createbook/CreateBookService';
import { DeleteBookResponse } from '../../application/modules/book/features/deletebook/DeleteBookResponse';
import { DeleteBookService } from '../../application/modules/book/features/deletebook/DeleteBookService';
import { GetBookResponse } from '../../application/modules/book/features/getbook/GetBookResponse';
import { GetBookService } from '../../application/modules/book/features/getbook/GetBookService';
import { GetBooksResponse } from '../../application/modules/book/features/getbooks/GetBooksResponse';
import { GetBooksService } from '../../application/modules/book/features/getbooks/GetBooksService';

@ApiTags('book')
@Controller('book')
export class BookController {
  constructor(
    private readonly createBookService: CreateBookService,
    private readonly getBooksService: GetBooksService,
    private readonly getBookService: GetBookService,
    private readonly deleteBookService: DeleteBookService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a book' })
  @ApiResponse({ status: 201, type: CreateBookResponse })
  @ApiResponse({
    status: 400,
    description: 'Book title is missing or too long',
  })
  async createBook(
    @Body() request: CreateBookRequest,
  ): Promise<CreateBookResponse> {
    return this.createBookService.handle(request);
  }

  @Get()
  @ApiOperation({ summary: 'List all books' })
  @ApiResponse({ status: 200, type: GetBooksResponse })
  async findAll(): Promise<GetBooksResponse> {
    return this.getBooksService.handle();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a book by id' })
  @ApiResponse({ status: 200, type: GetBookResponse })
  @ApiResponse({ status: 404, description: 'Book was not found' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<GetBookResponse> {
    return this.getBookService.handle({ id });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a book by id' })
  @ApiResponse({ status: 200, type: DeleteBookResponse })
  @ApiResponse({ status: 404, description: 'Book was not found' })
  async deleteBook(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<DeleteBookResponse> {
    return this.deleteBookService.handle({ id });
  }
}
