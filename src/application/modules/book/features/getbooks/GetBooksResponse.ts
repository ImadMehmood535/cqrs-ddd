import { ApiProperty } from '@nestjs/swagger';
import { Book } from '../../../../../domain/aggregates/BookAggregate/Book';

export class GetBooksResponseItem {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Domain Driven Design' })
  title!: string;
}

export class GetBooksResponse {
  @ApiProperty({ type: [GetBooksResponseItem] })
  items!: GetBooksResponseItem[];

  static fromDomain(books: Book[]): GetBooksResponse {
    const response = new GetBooksResponse();
    response.items = books.map((book) => ({
      id: book.id as number,
      title: book.title,
    }));
    return response;
  }
}
