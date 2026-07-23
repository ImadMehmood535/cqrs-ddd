import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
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
