import { ApiProperty } from '@nestjs/swagger';

/**
 * Envelope every endpoint returns. Field order, the `message` default and the
 * derived `success` flag are part of the published contract, so they mirror the
 * legacy feeds service (`utils/ApiReponse.js`) exactly.
 */
export class ApiResponse<TData> {
  @ApiProperty({ example: 200 })
  statusCode: number;

  data: TData;

  @ApiProperty({ example: 'Success' })
  message: string;

  @ApiProperty({ example: true })
  success: boolean;

  constructor(statusCode: number, data: TData, message = 'Success') {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }
}
