export const PROJECT_QUERIES = Symbol('PROJECT_QUERIES');

export interface ProjectReadModel {
  id: number;
  projectName: string;
  slug: string;
  aboutTitle: string | null;
  projectBanner: string | null;
  amenitiesTitle: string | null;
  nearbyTitle: string | null;
  mapTitle: string | null;
  lifestyleTitle: string | null;
  documentsTitle: string | null;
  galleryTitle: string | null;
  paymentTitle: string | null;
  projectConstructionUpdate: string | null;
  commissionTitle: string | null;
  location: string | null;
  projectType: string | null;
  description: string | null;
  startingPrice: number | null;
  estimation: string | null;
  locationLink: string | null;
  estimatedRentalRoi: string | null;
  thirdParty: string | null;
  isPublish: boolean;
  developerId: number;
  createdAt: string;
  updatedAt: string;
}

export interface IProjectQueries {
  findAll(): Promise<ProjectReadModel[]>;
  findById(id: number): Promise<ProjectReadModel | null>;
  findByDeveloperId(developerId: number): Promise<ProjectReadModel[]>;
}
