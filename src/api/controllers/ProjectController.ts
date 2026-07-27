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
import { ProjectProps } from '@domain/aggregates/ProjectAggregate/Project';
import { CreateProjectCommand } from '@application/modules/project/features/createproject/CreateProjectCommand';
import { CreateProjectRequest } from '@application/modules/project/features/createproject/CreateProjectRequest';
import { CreateProjectResponse } from '@application/modules/project/features/createproject/CreateProjectResponse';
import { DeleteProjectCommand } from '@application/modules/project/features/deleteproject/DeleteProjectCommand';
import { DeleteProjectResponse } from '@application/modules/project/features/deleteproject/DeleteProjectResponse';
import { GetProjectQuery } from '@application/modules/project/features/getproject/GetProjectQuery';
import { GetProjectResponse } from '@application/modules/project/features/getproject/GetProjectResponse';
import { GetProjectsQuery } from '@application/modules/project/features/getprojects/GetProjectsQuery';
import { GetProjectsResponse } from '@application/modules/project/features/getprojects/GetProjectsResponse';
import { UpdateProjectCommand } from '@application/modules/project/features/updateproject/UpdateProjectCommand';
import { UpdateProjectRequest } from '@application/modules/project/features/updateproject/UpdateProjectRequest';
import { UpdateProjectResponse } from '@application/modules/project/features/updateproject/UpdateProjectResponse';

@ApiTags('project')
@Controller('project')
export class ProjectController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a project' })
  @ApiResponse({ status: 201, type: CreateProjectResponse })
  @ApiResponse({ status: 400, description: 'Name or slug is invalid' })
  @ApiResponse({
    status: 409,
    description: 'A project with this slug already exists',
  })
  createProject(
    @Body() request: CreateProjectRequest,
  ): Promise<CreateProjectResponse> {
    return this.commandBus.execute<CreateProjectCommand, CreateProjectResponse>(
      new CreateProjectCommand(this.toProps(request)),
    );
  }

  @Get()
  @ApiOperation({ summary: 'List all projects' })
  @ApiResponse({ status: 200, type: GetProjectsResponse })
  findAll(): Promise<GetProjectsResponse> {
    return this.queryBus.execute<GetProjectsQuery, GetProjectsResponse>(
      new GetProjectsQuery(),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a project by id' })
  @ApiResponse({ status: 200, type: GetProjectResponse })
  @ApiResponse({ status: 404, description: 'Project was not found' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<GetProjectResponse> {
    return this.queryBus.execute<GetProjectQuery, GetProjectResponse>(
      new GetProjectQuery(id),
    );
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a project' })
  @ApiResponse({ status: 200, type: UpdateProjectResponse })
  @ApiResponse({ status: 400, description: 'Name or slug is invalid' })
  @ApiResponse({ status: 404, description: 'Project was not found' })
  @ApiResponse({
    status: 409,
    description: 'Another project with this slug already exists',
  })
  updateProject(
    @Param('id', ParseIntPipe) id: number,
    @Body() request: UpdateProjectRequest,
  ): Promise<UpdateProjectResponse> {
    return this.commandBus.execute<UpdateProjectCommand, UpdateProjectResponse>(
      new UpdateProjectCommand(id, this.toProps(request)),
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a project' })
  @ApiResponse({ status: 200, type: DeleteProjectResponse })
  @ApiResponse({ status: 404, description: 'Project was not found' })
  deleteProject(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<DeleteProjectResponse> {
    return this.commandBus.execute<DeleteProjectCommand, DeleteProjectResponse>(
      new DeleteProjectCommand(id),
    );
  }

  private toProps(
    request: CreateProjectRequest | UpdateProjectRequest,
  ): ProjectProps {
    return {
      projectName: request.projectName,
      slug: request.slug,
      aboutTitle: request.aboutTitle ?? null,
      projectBanner: request.projectBanner ?? null,
      amenitiesTitle: request.amenitiesTitle ?? null,
      nearbyTitle: request.nearbyTitle ?? null,
      mapTitle: request.mapTitle ?? null,
      lifestyleTitle: request.lifestyleTitle ?? null,
      documentsTitle: request.documentsTitle ?? null,
      galleryTitle: request.galleryTitle ?? null,
      paymentTitle: request.paymentTitle ?? null,
      projectConstructionUpdate: request.projectConstructionUpdate ?? null,
      commissionTitle: request.commissionTitle ?? null,
      location: request.location ?? null,
      projectType: request.projectType ?? null,
      description: request.description ?? null,
      startingPrice: request.startingPrice ?? null,
      estimation: request.estimation ?? null,
      locationLink: request.locationLink ?? null,
      estimatedRentalRoi: request.estimatedRentalRoi ?? null,
      thirdParty: request.thirdParty ?? null,
      isPublish: request.isPublish ?? false,
      developerId: request.developerId,
    };
  }
}
