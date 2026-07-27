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
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AddCityCommand } from '@application/modules/country/features/addcity/AddCityCommand';
import { AddCityRequest } from '@application/modules/country/features/addcity/AddCityRequest';
import { AddCityResponse } from '@application/modules/country/features/addcity/AddCityResponse';
import { CreateCountryCommand } from '@application/modules/country/features/createcountry/CreateCountryCommand';
import { CreateCountryRequest } from '@application/modules/country/features/createcountry/CreateCountryRequest';
import { CreateCountryResponse } from '@application/modules/country/features/createcountry/CreateCountryResponse';
import { DeleteCountryCommand } from '@application/modules/country/features/deletecountry/DeleteCountryCommand';
import { DeleteCountryResponse } from '@application/modules/country/features/deletecountry/DeleteCountryResponse';
import { GetCitiesQuery } from '@application/modules/country/features/getcities/GetCitiesQuery';
import { GetCitiesResponse } from '@application/modules/country/features/getcities/GetCitiesResponse';
import { GetCountriesQuery } from '@application/modules/country/features/getcountries/GetCountriesQuery';
import { GetCountriesResponse } from '@application/modules/country/features/getcountries/GetCountriesResponse';
import { GetCountryQuery } from '@application/modules/country/features/getcountry/GetCountryQuery';
import { GetCountryResponse } from '@application/modules/country/features/getcountry/GetCountryResponse';
import { RemoveCityCommand } from '@application/modules/country/features/removecity/RemoveCityCommand';
import { RemoveCityResponse } from '@application/modules/country/features/removecity/RemoveCityResponse';
import { UpdateCityCommand } from '@application/modules/country/features/updatecity/UpdateCityCommand';
import { UpdateCityRequest } from '@application/modules/country/features/updatecity/UpdateCityRequest';
import { UpdateCityResponse } from '@application/modules/country/features/updatecity/UpdateCityResponse';
import { UpdateCountryCommand } from '@application/modules/country/features/updatecountry/UpdateCountryCommand';
import { UpdateCountryRequest } from '@application/modules/country/features/updatecountry/UpdateCountryRequest';
import { UpdateCountryResponse } from '@application/modules/country/features/updatecountry/UpdateCountryResponse';

@ApiTags('country')
@Controller('country')
export class CountryController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a country' })
  @ApiResponse({ status: 201, type: CreateCountryResponse })
  @ApiResponse({ status: 400, description: 'Name or image url is invalid' })
  @ApiResponse({
    status: 409,
    description: 'A country with this name already exists',
  })
  createCountry(
    @Body() request: CreateCountryRequest,
  ): Promise<CreateCountryResponse> {
    return this.commandBus.execute<CreateCountryCommand, CreateCountryResponse>(
      new CreateCountryCommand(request.name, request.imageUrl),
    );
  }

  @Get()
  @ApiOperation({ summary: 'List all countries with their cities' })
  @ApiResponse({ status: 200, type: GetCountriesResponse })
  findAll(): Promise<GetCountriesResponse> {
    return this.queryBus.execute<GetCountriesQuery, GetCountriesResponse>(
      new GetCountriesQuery(),
    );
  }

  // Static route MUST be declared before ':id' so it is not captured by it.
  @Get('cities')
  @ApiOperation({ summary: 'List all cities across every country' })
  @ApiResponse({ status: 200, type: GetCitiesResponse })
  findAllCities(): Promise<GetCitiesResponse> {
    return this.queryBus.execute<GetCitiesQuery, GetCitiesResponse>(
      new GetCitiesQuery(),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a country with its cities' })
  @ApiResponse({ status: 200, type: GetCountryResponse })
  @ApiResponse({ status: 404, description: 'Country was not found' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<GetCountryResponse> {
    return this.queryBus.execute<GetCountryQuery, GetCountryResponse>(
      new GetCountryQuery(id),
    );
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a country' })
  @ApiResponse({ status: 200, type: UpdateCountryResponse })
  @ApiResponse({ status: 400, description: 'Name or image url is invalid' })
  @ApiResponse({ status: 404, description: 'Country was not found' })
  @ApiResponse({
    status: 409,
    description: 'Another country with this name already exists',
  })
  updateCountry(
    @Param('id', ParseIntPipe) id: number,
    @Body() request: UpdateCountryRequest,
  ): Promise<UpdateCountryResponse> {
    return this.commandBus.execute<UpdateCountryCommand, UpdateCountryResponse>(
      new UpdateCountryCommand(id, request.name, request.imageUrl),
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a country and its cities' })
  @ApiResponse({ status: 200, type: DeleteCountryResponse })
  @ApiResponse({ status: 404, description: 'Country was not found' })
  deleteCountry(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<DeleteCountryResponse> {
    return this.commandBus.execute<DeleteCountryCommand, DeleteCountryResponse>(
      new DeleteCountryCommand(id),
    );
  }

  @Post(':id/city')
  @ApiOperation({ summary: 'Add a city to a country' })
  @ApiResponse({ status: 201, type: AddCityResponse })
  @ApiResponse({
    status: 400,
    description: 'City name is duplicate or invalid',
  })
  @ApiResponse({ status: 404, description: 'Country was not found' })
  addCity(
    @Param('id', ParseIntPipe) id: number,
    @Body() request: AddCityRequest,
  ): Promise<AddCityResponse> {
    return this.commandBus.execute<AddCityCommand, AddCityResponse>(
      new AddCityCommand(id, request.name, request.imageUrl),
    );
  }

  @Put(':id/city/:cityId')
  @ApiOperation({ summary: 'Update a city of a country' })
  @ApiResponse({ status: 200, type: UpdateCityResponse })
  @ApiResponse({
    status: 400,
    description: 'City name is duplicate or invalid',
  })
  @ApiResponse({ status: 404, description: 'Country or city was not found' })
  updateCity(
    @Param('id', ParseIntPipe) id: number,
    @Param('cityId', ParseIntPipe) cityId: number,
    @Body() request: UpdateCityRequest,
  ): Promise<UpdateCityResponse> {
    return this.commandBus.execute<UpdateCityCommand, UpdateCityResponse>(
      new UpdateCityCommand(id, cityId, request.name, request.imageUrl),
    );
  }

  @Delete(':id/city/:cityId')
  @ApiOperation({ summary: 'Remove a city from a country' })
  @ApiResponse({ status: 200, type: RemoveCityResponse })
  @ApiResponse({ status: 404, description: 'Country or city was not found' })
  removeCity(
    @Param('id', ParseIntPipe) id: number,
    @Param('cityId', ParseIntPipe) cityId: number,
  ): Promise<RemoveCityResponse> {
    return this.commandBus.execute<RemoveCityCommand, RemoveCityResponse>(
      new RemoveCityCommand(id, cityId),
    );
  }
}
