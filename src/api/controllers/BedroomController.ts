import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  ChangeBedroomBody,
  ChangeBedroomRequest,
} from '../../application/modules/bedroom/features/changebedroom/ChangeBedroomRequest';
import { ChangeBedroomResponse } from '../../application/modules/bedroom/features/changebedroom/ChangeBedroomResponse';
import { ChangeBedroomService } from '../../application/modules/bedroom/features/changebedroom/ChangeBedroomService';
import { CreateBedroomRequest } from '../../application/modules/bedroom/features/createbedroom/CreateBedroomRequest';
import { CreateBedroomResponse } from '../../application/modules/bedroom/features/createbedroom/CreateBedroomResponse';
import { CreateBedroomService } from '../../application/modules/bedroom/features/createbedroom/CreateBedroomService';
import { DeleteBedroomResponse } from '../../application/modules/bedroom/features/deletebedroom/DeleteBedroomResponse';
import { DeleteBedroomService } from '../../application/modules/bedroom/features/deletebedroom/DeleteBedroomService';
import { GetBedroomResponse } from '../../application/modules/bedroom/features/getbedroom/GetBedroomResponse';
import { GetBedroomService } from '../../application/modules/bedroom/features/getbedroom/GetBedroomService';
import { GetBedroomsResponse } from '../../application/modules/bedroom/features/getbedrooms/GetBedroomsResponse';
import { GetBedroomsService } from '../../application/modules/bedroom/features/getbedrooms/GetBedroomsService';

@ApiTags('bedroom')
@Controller('bedroom')
export class BedroomController {
  constructor(
    private readonly createBedroomService: CreateBedroomService,
    private readonly getBedroomsService: GetBedroomsService,
    private readonly getBedroomService: GetBedroomService,
    private readonly changeBedroomService: ChangeBedroomService,
    private readonly deleteBedroomService: DeleteBedroomService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a bedroom' })
  @ApiResponse({ status: 201, type: CreateBedroomResponse })
  @ApiResponse({
    status: 400,
    description: 'Bedroom name is missing or area is not greater than 0',
  })
  async createBedroom(
    @Body() request: CreateBedroomRequest,
  ): Promise<CreateBedroomResponse> {
    return this.createBedroomService.handle(request);
  }

  @Get()
  @ApiOperation({ summary: 'List all bedrooms' })
  @ApiResponse({ status: 200, type: GetBedroomsResponse })
  async findAll(): Promise<GetBedroomsResponse> {
    return this.getBedroomsService.handle();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a bedroom by id' })
  @ApiResponse({ status: 200, type: GetBedroomResponse })
  @ApiResponse({ status: 404, description: 'Bedroom was not found' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<GetBedroomResponse> {
    return this.getBedroomService.handle({ id });
  }

  @Put(':id')
  @ApiOperation({ summary: 'Change a bedroom by id' })
  @ApiResponse({ status: 200, type: ChangeBedroomResponse })
  @ApiResponse({
    status: 400,
    description: 'Bedroom name is missing or area is not greater than 0',
  })
  @ApiResponse({ status: 404, description: 'Bedroom was not found' })
  async changeBedroom(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: ChangeBedroomBody,
  ): Promise<ChangeBedroomResponse> {
    const request: ChangeBedroomRequest = { id, ...body };
    return this.changeBedroomService.handle(request);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a bedroom by id' })
  @ApiResponse({ status: 200, type: DeleteBedroomResponse })
  @ApiResponse({ status: 404, description: 'Bedroom was not found' })
  async deleteBedroom(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<DeleteBedroomResponse> {
    return this.deleteBedroomService.handle({ id });
  }
}
