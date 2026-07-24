import { Inject, Injectable } from '@nestjs/common';
import { Bedroom } from '../../../../../domain/aggregates/BedroomAggregate/Bedroom';
import {
  BEDROOM_REPOSITORY,
  IBedroomRepository,
} from '../../../../../domain/aggregates/BedroomAggregate/IBedroomRepository';
import { CreateBedroomRequest } from './CreateBedroomRequest';
import { CreateBedroomResponse } from './CreateBedroomResponse';

@Injectable()
export class CreateBedroomService {
  constructor(
    @Inject(BEDROOM_REPOSITORY)
    private readonly bedroomRepository: IBedroomRepository,
  ) {}

  async handle(request: CreateBedroomRequest): Promise<CreateBedroomResponse> {
    const bedroom = Bedroom.create(request.name, request.area);
    const saved = await this.bedroomRepository.create(bedroom);
    return CreateBedroomResponse.fromDomain(saved);
  }
}
