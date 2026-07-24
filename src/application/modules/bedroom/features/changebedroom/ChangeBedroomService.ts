import { Inject, Injectable } from '@nestjs/common';
import {
  BEDROOM_REPOSITORY,
  IBedroomRepository,
} from '../../../../../domain/aggregates/BedroomAggregate/IBedroomRepository';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import { ChangeBedroomRequest } from './ChangeBedroomRequest';
import { ChangeBedroomResponse } from './ChangeBedroomResponse';

@Injectable()
export class ChangeBedroomService {
  constructor(
    @Inject(BEDROOM_REPOSITORY)
    private readonly bedroomRepository: IBedroomRepository,
  ) {}

  async handle(request: ChangeBedroomRequest): Promise<ChangeBedroomResponse> {
    const bedroom = await this.bedroomRepository.findById(request.id);

    if (!bedroom) {
      throw new NotFoundError(`Bedroom ${request.id} was not found.`);
    }

    bedroom.setName(request.name);
    bedroom.setArea(request.area);

    const saved = await this.bedroomRepository.update(bedroom);
    return ChangeBedroomResponse.fromDomain(saved);
  }
}
