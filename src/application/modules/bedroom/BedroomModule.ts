import { Module } from '@nestjs/common';
import { BedroomPersistenceModule } from '../../../infrastructure/persistence/BedroomPersistenceModule';
import { ChangeBedroomService } from './features/changebedroom/ChangeBedroomService';
import { CreateBedroomService } from './features/createbedroom/CreateBedroomService';
import { DeleteBedroomService } from './features/deletebedroom/DeleteBedroomService';
import { GetBedroomService } from './features/getbedroom/GetBedroomService';
import { GetBedroomsService } from './features/getbedrooms/GetBedroomsService';

@Module({
  imports: [BedroomPersistenceModule],
  providers: [
    CreateBedroomService,
    GetBedroomsService,
    GetBedroomService,
    ChangeBedroomService,
    DeleteBedroomService,
  ],
  exports: [
    CreateBedroomService,
    GetBedroomsService,
    GetBedroomService,
    ChangeBedroomService,
    DeleteBedroomService,
  ],
})
export class BedroomModule {}
