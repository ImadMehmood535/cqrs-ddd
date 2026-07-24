import { ApiProperty } from '@nestjs/swagger';

export class ChangeBedroomBody {
  @ApiProperty({ example: 'Guest bedroom', maxLength: 100 })
  name!: string;

  @ApiProperty({ example: 14, minimum: 1 })
  area!: number;
}

export class ChangeBedroomRequest extends ChangeBedroomBody {
  id!: number;
}
