import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { BookModel } from '@domain/aggregates/BookAggregate/BookModel';
import { CityModel } from '@domain/aggregates/CountryAggregate/CityModel';
import { CountryModel } from '@domain/aggregates/CountryAggregate/CountryModel';
import { DeveloperModel } from '@domain/aggregates/DeveloperAggregate/DeveloperModel';
import { ProjectModel } from '@domain/aggregates/ProjectAggregate/ProjectModel';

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
        models: [
          BookModel,
          CountryModel,
          CityModel,
          DeveloperModel,
          ProjectModel,
        ],
        autoLoadModels: true,
        synchronize: true,
        logging: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
