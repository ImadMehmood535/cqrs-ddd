import {
  Body,
  Controller,
  Get,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateAmenityCommand } from '../../application/modules/amenity/features/createamenity/CreateAmenityCommand';
import { CreateAmenityRequest } from '../../application/modules/amenity/features/createamenity/CreateAmenityRequest';
import { CreateAmenityResponse } from '../../application/modules/amenity/features/createamenity/CreateAmenityResponse';
import { GetAmenitiesQuery } from '../../application/modules/amenity/features/getamenities/GetAmenitiesQuery';
import { GetAmenitiesResponse } from '../../application/modules/amenity/features/getamenities/GetAmenitiesResponse';

// The `images` multipart file, augmented by multer-s3 with its S3 `location`.
type UploadedImage = Express.Multer.File & { location?: string };

@ApiTags('amenity')
@Controller('amenity')
export class AmenityController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('images'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Create an amenity (upload an image or supply an image_url)',
  })
  @ApiResponse({ status: 201, type: CreateAmenityResponse })
  @ApiResponse({ status: 400, description: 'Name or image is missing' })
  createAmenity(
    @Body() request: CreateAmenityRequest,
    @UploadedFile() file?: UploadedImage,
  ): Promise<CreateAmenityResponse> {
    return this.commandBus.execute<CreateAmenityCommand, CreateAmenityResponse>(
      new CreateAmenityCommand(request.name, request.image_url, file?.location),
    );
  }

  @Get()
  @ApiOperation({ summary: 'List all amenities' })
  @ApiResponse({ status: 200, type: GetAmenitiesResponse })
  findAll(): Promise<GetAmenitiesResponse> {
    return this.queryBus.execute<GetAmenitiesQuery, GetAmenitiesResponse>(
      new GetAmenitiesQuery(),
    );
  }
}
