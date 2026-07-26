import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AssetImageModel } from '../../domain/aggregates/AssetAggregate/AssetImageModel';
import { EventModel } from '../../domain/aggregates/EventAggregate/EventModel';
import { EventFormModel } from '../../domain/aggregates/EventFormAggregate/EventFormModel';
import { FolderModel } from '../../domain/aggregates/FolderAggregate/FolderModel';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: 'postgres' as const,
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get<string>('DB_PORT', '5432')),
        username: config.get<string>('DB_USER', 'postgres'),
        password: config.get<string>('DB_PASS', 'postgres'),
        database: config.get<string>('DB_NAME', 'library'),
        models: [EventModel, EventFormModel, AssetImageModel, FolderModel],
        autoLoadModels: true,
        synchronize: true,
        logging: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
