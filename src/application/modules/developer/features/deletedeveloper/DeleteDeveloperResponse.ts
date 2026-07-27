import { ApiProperty } from '@nestjs/swagger';

export class DeleteDeveloperResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: true })
  deleted!: boolean;

  static of(id: number, deleted: boolean): DeleteDeveloperResponse {
    const response = new DeleteDeveloperResponse();
    response.id = id;
    response.deleted = deleted;
    return response;
  }
}
