import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ProjectModel } from '@domain/aggregates/ProjectAggregate/ProjectModel';
import {
  ProjectReadModel,
  IProjectQueries,
} from './abstraction/IProjectQueries';

@Injectable()
export class ProjectQueries implements IProjectQueries {
  constructor(
    @InjectModel(ProjectModel)
    private readonly projectModel: typeof ProjectModel,
  ) {}

  async findAll(): Promise<ProjectReadModel[]> {
    const rows = await this.projectModel.findAll({ order: [['id', 'ASC']] });
    return rows.map((row) => this.toReadModel(row));
  }

  async findById(id: number): Promise<ProjectReadModel | null> {
    const row = await this.projectModel.findOne({ where: { id } });
    return row ? this.toReadModel(row) : null;
  }

  async findByDeveloperId(developerId: number): Promise<ProjectReadModel[]> {
    const rows = await this.projectModel.findAll({
      where: { developerId },
      order: [['id', 'ASC']],
    });
    return rows.map((row) => this.toReadModel(row));
  }

  private toReadModel(row: ProjectModel): ProjectReadModel {
    return {
      id: row.id as number,
      projectName: row.projectName,
      slug: row.slug,
      aboutTitle: row.aboutTitle,
      projectBanner: row.projectBanner,
      amenitiesTitle: row.amenitiesTitle,
      nearbyTitle: row.nearbyTitle,
      mapTitle: row.mapTitle,
      lifestyleTitle: row.lifestyleTitle,
      documentsTitle: row.documentsTitle,
      galleryTitle: row.galleryTitle,
      paymentTitle: row.paymentTitle,
      projectConstructionUpdate: row.projectConstructionUpdate,
      commissionTitle: row.commissionTitle,
      location: row.location,
      projectType: row.projectType,
      description: row.description,
      startingPrice:
        row.startingPrice === null ? null : Number(row.startingPrice),
      estimation: row.estimation,
      locationLink: row.locationLink,
      estimatedRentalRoi: row.estimatedRentalRoi,
      thirdParty: row.thirdParty,
      isPublish: row.isPublish,
      developerId: row.developerId,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
