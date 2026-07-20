import { ApiProperty } from '@nestjs/swagger';

export class DeleteBookResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: true })
  deleted!: boolean;

  static of(id: number, deleted: boolean): DeleteBookResponse {
    const response = new DeleteBookResponse();
    response.id = id;
    response.deleted = deleted;
    return response;
  }
}
