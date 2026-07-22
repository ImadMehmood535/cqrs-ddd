import { ApiProperty } from '@nestjs/swagger';
import { BookReadModel } from '../../../../../infrastructure/queries/abstraction/IBookQueries';

export class GetBooksResponseItem {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Domain Driven Design' })
  title!: string;
}

export class GetBooksResponse {
  @ApiProperty({ type: [GetBooksResponseItem] })
  items!: GetBooksResponseItem[];

  static from(books: BookReadModel[]): GetBooksResponse {
    const response = new GetBooksResponse();
    response.items = books.map((book) => ({
      id: book.id,
      title: book.title,
    }));
    return response;
  }
}
