import { Inject, Injectable } from '@nestjs/common';
import {
  BEDROOM_REPOSITORY,
  IBedroomRepository,
} from '../../../../../domain/aggregates/BedroomAggregate/IBedroomRepository';
import { GetBedroomsResponse } from './GetBedroomsResponse';

@Injectable()
export class GetBedroomsService {
  constructor(
    @Inject(BEDROOM_REPOSITORY)
    private readonly bedroomRepository: IBedroomRepository,
  ) {}

  async handle(): Promise<GetBedroomsResponse> {
    const bedrooms = await this.bedroomRepository.findAll();
    return GetBedroomsResponse.fromDomain(bedrooms);
  }
}
