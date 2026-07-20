import { ApiProperty } from '@nestjs/swagger';
import { Book } from '../../../../../domain/aggregates/BookAggregate/Book';

export class GetBookResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Domain Driven Design' })
  title!: string;

  static fromDomain(book: Book): GetBookResponse {
    const response = new GetBookResponse();
    response.id = book.id as number;
    response.title = book.title;
    return response;
  }
}
