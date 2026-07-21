import { ApiProperty } from '@nestjs/swagger';
import { BookReadModel } from '../../../../../domain/aggregates/BookAggregate/IBookQueries';

export class GetBookResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Domain Driven Design' })
  title!: string;

  static from(book: BookReadModel): GetBookResponse {
    const response = new GetBookResponse();
    response.id = book.id;
    response.title = book.title;
    return response;
  }
}
