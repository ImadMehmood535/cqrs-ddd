import { ApiProperty } from '@nestjs/swagger';

export class DeleteBedroomResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: true })
  deleted!: boolean;

  static of(id: number, deleted: boolean): DeleteBedroomResponse {
    const response = new DeleteBedroomResponse();
    response.id = id;
    response.deleted = deleted;
    return response;
  }
}
