import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateBookCommand } from '../../application/modules/book/features/createbook/CreateBookCommand';
import { CreateBookRequest } from '../../application/modules/book/features/createbook/CreateBookRequest';
import { CreateBookResponse } from '../../application/modules/book/features/createbook/CreateBookResponse';
import { DeleteBookCommand } from '../../application/modules/book/features/deletebook/DeleteBookCommand';
import { DeleteBookResponse } from '../../application/modules/book/features/deletebook/DeleteBookResponse';
import { GetBookQuery } from '../../application/modules/book/features/getbook/GetBookQuery';
import { GetBookResponse } from '../../application/modules/book/features/getbook/GetBookResponse';
import { GetBooksQuery } from '../../application/modules/book/features/getbooks/GetBooksQuery';
import { GetBooksResponse } from '../../application/modules/book/features/getbooks/GetBooksResponse';

@ApiTags('book')
@Controller('book')
export class BookController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a book' })
  @ApiResponse({ status: 201, type: CreateBookResponse })
  @ApiResponse({
    status: 400,
    description: 'Book title is missing or too long',
  })
  createBook(@Body() request: CreateBookRequest): Promise<CreateBookResponse> {
    return this.commandBus.execute<CreateBookCommand, CreateBookResponse>(
      new CreateBookCommand(request.title),
    );
  }

  @Get()
  @ApiOperation({ summary: 'List all books' })
  @ApiResponse({ status: 200, type: GetBooksResponse })
  findAll(): Promise<GetBooksResponse> {
    return this.queryBus.execute<GetBooksQuery, GetBooksResponse>(
      new GetBooksQuery(),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a book by id' })
  @ApiResponse({ status: 200, type: GetBookResponse })
  @ApiResponse({ status: 404, description: 'Book was not found' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<GetBookResponse> {
    return this.queryBus.execute<GetBookQuery, GetBookResponse>(
      new GetBookQuery(id),
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a book by id' })
  @ApiResponse({ status: 200, type: DeleteBookResponse })
  @ApiResponse({ status: 404, description: 'Book was not found' })
  deleteBook(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<DeleteBookResponse> {
    return this.commandBus.execute<DeleteBookCommand, DeleteBookResponse>(
      new DeleteBookCommand(id),
    );
  }
}
