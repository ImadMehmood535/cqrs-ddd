import { ApiProperty } from '@nestjs/swagger';

export class DeleteProjectResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: true })
  deleted!: boolean;

  static of(id: number, deleted: boolean): DeleteProjectResponse {
    const response = new DeleteProjectResponse();
    response.id = id;
    response.deleted = deleted;
    return response;
  }
}
