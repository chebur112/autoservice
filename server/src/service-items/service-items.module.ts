import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ServiceItem } from '../models';
import { ServiceItemsController } from './service-items.controller';
import { ServiceItemsService } from './service-items.service';

@Module({
  imports: [SequelizeModule.forFeature([ServiceItem])],
  controllers: [ServiceItemsController],
  providers: [ServiceItemsService],
})
export class ServiceItemsModule {}
