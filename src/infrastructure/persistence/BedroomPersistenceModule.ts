import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BEDROOM_REPOSITORY } from '../../domain/aggregates/BedroomAggregate/IBedroomRepository';
import { BedroomModel } from '../../domain/aggregates/BedroomAggregate/BedroomModel';
import { BedroomRepository } from './repositories/BedroomRepository';

@Module({
  imports: [SequelizeModule.forFeature([BedroomModel])],
  providers: [{ provide: BEDROOM_REPOSITORY, useClass: BedroomRepository }],
  exports: [BEDROOM_REPOSITORY],
})
export class BedroomPersistenceModule {}
