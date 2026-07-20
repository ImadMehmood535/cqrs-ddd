import { ApiProperty } from '@nestjs/swagger';
import { Book } from '../../../../../domain/aggregates/BookAggregate/Book';

export class CreateBookResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Domain Driven Design' })
  title!: string;

  static fromDomain(book: Book): CreateBookResponse {
    const response = new CreateBookResponse();
    response.id = book.id as number;
    response.title = book.title;
    return response;
  }
}
