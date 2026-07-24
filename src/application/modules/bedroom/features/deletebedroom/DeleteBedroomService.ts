import { Inject, Injectable } from '@nestjs/common';
import {
  BEDROOM_REPOSITORY,
  IBedroomRepository,
} from '../../../../../domain/aggregates/BedroomAggregate/IBedroomRepository';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import { DeleteBedroomRequest } from './DeleteBedroomRequest';
import { DeleteBedroomResponse } from './DeleteBedroomResponse';

@Injectable()
export class DeleteBedroomService {
  constructor(
    @Inject(BEDROOM_REPOSITORY)
    private readonly bedroomRepository: IBedroomRepository,
  ) {}

  async handle(request: DeleteBedroomRequest): Promise<DeleteBedroomResponse> {
    const bedroom = await this.bedroomRepository.findById(request.id);

    if (!bedroom) {
      throw new NotFoundError(`Bedroom ${request.id} was not found.`);
    }

    await this.bedroomRepository.delete(request.id);

    return DeleteBedroomResponse.of(request.id, true);
  }
}
