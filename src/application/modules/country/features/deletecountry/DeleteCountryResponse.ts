import { ApiProperty } from '@nestjs/swagger';

export class DeleteCountryResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: true })
  deleted!: boolean;

  static of(id: number, deleted: boolean): DeleteCountryResponse {
    const response = new DeleteCountryResponse();
    response.id = id;
    response.deleted = deleted;
    return response;
  }
}
