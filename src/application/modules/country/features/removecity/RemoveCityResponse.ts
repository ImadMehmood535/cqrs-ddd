import { ApiProperty } from '@nestjs/swagger';

export class RemoveCityResponse {
  @ApiProperty({ example: 1 })
  countryId!: number;

  @ApiProperty({ example: 2 })
  cityId!: number;

  @ApiProperty({ example: true })
  removed!: boolean;

  static of(countryId: number, cityId: number): RemoveCityResponse {
    const response = new RemoveCityResponse();
    response.countryId = countryId;
    response.cityId = cityId;
    response.removed = true;
    return response;
  }
}
