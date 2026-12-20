import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Car, User } from '../models';
import { CarsController } from './cars.controller';
import { CarsService } from './cars.service';

@Module({
  imports: [SequelizeModule.forFeature([Car, User])],
  controllers: [CarsController],
  providers: [CarsService],
})
export class CarsModule {}
