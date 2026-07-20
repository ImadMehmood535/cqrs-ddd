import { ApiProperty } from '@nestjs/swagger';

export class CreateBookRequest {
  @ApiProperty({ example: 'Domain Driven Design', maxLength: 255 })
  title!: string;
}
