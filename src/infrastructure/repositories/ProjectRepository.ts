import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { col, fn, Op, where } from 'sequelize';
import {
  Project,
  ProjectProps,
} from '@domain/aggregates/ProjectAggregate/Project';
import { ProjectModel } from '@domain/aggregates/ProjectAggregate/ProjectModel';
import { IProjectRepository } from './abstraction/IProjectRepository';

@Injectable()
export class ProjectRepository implements IProjectRepository {
  constructor(
    @InjectModel(ProjectModel)
    private readonly projectModel: typeof ProjectModel,
  ) {}

  // save is only for creating a new project.
  async save(project: Project): Promise<Project> {
    const created = await this.projectModel.create(
      this.toAttributes(project.props),
    );
    return Project.rehydrate(created.id as number, this.toProps(created));
  }

  async updateProject(project: Project): Promise<void> {
    await this.projectModel.update(this.toAttributes(project.props), {
      where: { id: project.id as number },
    });
  }

  async findById(id: number): Promise<Project | null> {
    const row = await this.projectModel.findOne({ where: { id } });
    return row ? Project.rehydrate(row.id as number, this.toProps(row)) : null;
  }

  async existsBySlug(slug: string, exceptId?: number): Promise<boolean> {
    const slugMatch = where(
      fn('lower', col('slug')),
      slug.trim().toLowerCase(),
    );

    const count = await this.projectModel.count({
      where:
        exceptId === undefined
          ? slugMatch
          : { [Op.and]: [slugMatch, { id: { [Op.ne]: exceptId } }] },
    });

    return count > 0;
  }

  async existsByDeveloperId(developerId: number): Promise<boolean> {
    const count = await this.projectModel.count({ where: { developerId } });
    return count > 0;
  }

  async delete(id: number): Promise<boolean> {
    const destroyed = await this.projectModel.destroy({ where: { id } });
    return destroyed > 0;
  }

  private toAttributes(props: ProjectProps) {
    return {
      ...props,
      startingPrice:
        props.startingPrice === null ? null : String(props.startingPrice),
    };
  }

  private toProps(row: ProjectModel): ProjectProps {
    return {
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
    };
  }
}
