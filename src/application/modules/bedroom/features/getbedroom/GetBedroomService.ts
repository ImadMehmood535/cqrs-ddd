import { Inject, Injectable } from '@nestjs/common';
import {
  BEDROOM_REPOSITORY,
  IBedroomRepository,
} from '../../../../../domain/aggregates/BedroomAggregate/IBedroomRepository';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import { GetBedroomRequest } from './GetBedroomRequest';
import { GetBedroomResponse } from './GetBedroomResponse';

@Injectable()
export class GetBedroomService {
  constructor(
    @Inject(BEDROOM_REPOSITORY)
    private readonly bedroomRepository: IBedroomRepository,
  ) {}

  async handle(request: GetBedroomRequest): Promise<GetBedroomResponse> {
    const bedroom = await this.bedroomRepository.findById(request.id);

    if (!bedroom) {
      throw new NotFoundError(`Bedroom ${request.id} was not found.`);
    }

    return GetBedroomResponse.fromDomain(bedroom);
  }
}
