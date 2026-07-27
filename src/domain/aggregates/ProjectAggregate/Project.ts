import { DomainError } from '@shared/errors/DomainError';

const NAME_MAX_LENGTH = 255;
const SLUG_MAX_LENGTH = 255;

export interface ProjectProps {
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
}

export class Project {
  private constructor(
    private readonly _id: number | null,
    private _props: ProjectProps,
  ) {}

  static create(props: ProjectProps): Project {
    const project = new Project(null, Project.blankProps());
    project.apply(props);
    return project;
  }

  static rehydrate(id: number, props: ProjectProps): Project {
    return new Project(id, { ...props });
  }

  get id(): number | null {
    return this._id;
  }

  get props(): ProjectProps {
    return { ...this._props };
  }

  get slug(): string {
    return this._props.slug;
  }

  get developerId(): number {
    return this._props.developerId;
  }

  update(props: ProjectProps): void {
    this.apply(props);
  }

  private apply(props: ProjectProps): void {
    const projectName = (props.projectName ?? '').trim();
    if (projectName.length === 0) {
      throw new DomainError('Project name is required.');
    }
    if (projectName.length > NAME_MAX_LENGTH) {
      throw new DomainError(
        `Project name must be ${NAME_MAX_LENGTH} characters or fewer.`,
      );
    }

    const slug = (props.slug ?? '').trim();
    if (slug.length === 0) {
      throw new DomainError('Project slug is required.');
    }
    if (slug.length > SLUG_MAX_LENGTH) {
      throw new DomainError(
        `Project slug must be ${SLUG_MAX_LENGTH} characters or fewer.`,
      );
    }

    if (!Number.isInteger(props.developerId) || props.developerId <= 0) {
      throw new DomainError('Project developer is required.');
    }

    this._props = { ...props, projectName, slug };
  }

  private static blankProps(): ProjectProps {
    return {
      projectName: '',
      slug: '',
      aboutTitle: null,
      projectBanner: null,
      amenitiesTitle: null,
      nearbyTitle: null,
      mapTitle: null,
      lifestyleTitle: null,
      documentsTitle: null,
      galleryTitle: null,
      paymentTitle: null,
      projectConstructionUpdate: null,
      commissionTitle: null,
      location: null,
      projectType: null,
      description: null,
      startingPrice: null,
      estimation: null,
      locationLink: null,
      estimatedRentalRoi: null,
      thirdParty: null,
      isPublish: false,
      developerId: 0,
    };
  }
}
