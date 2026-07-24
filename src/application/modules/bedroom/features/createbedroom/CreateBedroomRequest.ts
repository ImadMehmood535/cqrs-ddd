import { ApiProperty } from '@nestjs/swagger';

export class CreateBedroomRequest {
  @ApiProperty({ example: 'Master bedroom', maxLength: 100 })
  name!: string;

  @ApiProperty({ example: 18, minimum: 1 })
  area!: number;
}
