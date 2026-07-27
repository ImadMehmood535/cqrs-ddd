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
import { CreateDeveloperCommand } from '@application/modules/developer/features/createdeveloper/CreateDeveloperCommand';
import { CreateDeveloperRequest } from '@application/modules/developer/features/createdeveloper/CreateDeveloperRequest';
import { CreateDeveloperResponse } from '@application/modules/developer/features/createdeveloper/CreateDeveloperResponse';
import { DeleteDeveloperCommand } from '@application/modules/developer/features/deletedeveloper/DeleteDeveloperCommand';
import { DeleteDeveloperResponse } from '@application/modules/developer/features/deletedeveloper/DeleteDeveloperResponse';
import { GetDeveloperQuery } from '@application/modules/developer/features/getdeveloper/GetDeveloperQuery';
import { GetDeveloperResponse } from '@application/modules/developer/features/getdeveloper/GetDeveloperResponse';
import { GetDeveloperProjectsQuery } from '@application/modules/developer/features/getdeveloperprojects/GetDeveloperProjectsQuery';
import { GetDeveloperProjectsResponse } from '@application/modules/developer/features/getdeveloperprojects/GetDeveloperProjectsResponse';
import { GetDevelopersQuery } from '@application/modules/developer/features/getdevelopers/GetDevelopersQuery';
import { GetDevelopersResponse } from '@application/modules/developer/features/getdevelopers/GetDevelopersResponse';
import { UpdateDeveloperCommand } from '@application/modules/developer/features/updatedeveloper/UpdateDeveloperCommand';
import { UpdateDeveloperRequest } from '@application/modules/developer/features/updatedeveloper/UpdateDeveloperRequest';
import { UpdateDeveloperResponse } from '@application/modules/developer/features/updatedeveloper/UpdateDeveloperResponse';

@ApiTags('developer')
@Controller('developer')
export class DeveloperController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a developer' })
  @ApiResponse({ status: 201, type: CreateDeveloperResponse })
  @ApiResponse({ status: 400, description: 'Name is invalid' })
  createDeveloper(
    @Body() request: CreateDeveloperRequest,
  ): Promise<CreateDeveloperResponse> {
    return this.commandBus.execute<
      CreateDeveloperCommand,
      CreateDeveloperResponse
    >(
      new CreateDeveloperCommand(
        request.name,
        request.bio ?? null,
        request.images ?? [],
        request.featured ?? false,
        request.isActive ?? true,
      ),
    );
  }

  @Get()
  @ApiOperation({ summary: 'List all developers' })
  @ApiResponse({ status: 200, type: GetDevelopersResponse })
  findAll(): Promise<GetDevelopersResponse> {
    return this.queryBus.execute<GetDevelopersQuery, GetDevelopersResponse>(
      new GetDevelopersQuery(),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a developer by id' })
  @ApiResponse({ status: 200, type: GetDeveloperResponse })
  @ApiResponse({ status: 404, description: 'Developer was not found' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<GetDeveloperResponse> {
    return this.queryBus.execute<GetDeveloperQuery, GetDeveloperResponse>(
      new GetDeveloperQuery(id),
    );
  }

  @Get(':id/projects')
  @ApiOperation({ summary: "List a developer's projects" })
  @ApiResponse({ status: 200, type: GetDeveloperProjectsResponse })
  @ApiResponse({ status: 404, description: 'Developer was not found' })
  findProjects(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<GetDeveloperProjectsResponse> {
    return this.queryBus.execute<
      GetDeveloperProjectsQuery,
      GetDeveloperProjectsResponse
    >(new GetDeveloperProjectsQuery(id));
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a developer' })
  @ApiResponse({ status: 200, type: UpdateDeveloperResponse })
  @ApiResponse({ status: 400, description: 'Name is invalid' })
  @ApiResponse({ status: 404, description: 'Developer was not found' })
  updateDeveloper(
    @Param('id', ParseIntPipe) id: number,
    @Body() request: UpdateDeveloperRequest,
  ): Promise<UpdateDeveloperResponse> {
    return this.commandBus.execute<
      UpdateDeveloperCommand,
      UpdateDeveloperResponse
    >(
      new UpdateDeveloperCommand(
        id,
        request.name,
        request.bio ?? null,
        request.images ?? [],
        request.featured ?? false,
        request.isActive ?? true,
      ),
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a developer' })
  @ApiResponse({ status: 200, type: DeleteDeveloperResponse })
  @ApiResponse({ status: 404, description: 'Developer was not found' })
  deleteDeveloper(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<DeleteDeveloperResponse> {
    return this.commandBus.execute<
      DeleteDeveloperCommand,
      DeleteDeveloperResponse
    >(new DeleteDeveloperCommand(id));
  }
}
