import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Part } from '../models';
import { PartsController } from './parts.controller';
import { PartsService } from './parts.service';

@Module({
  imports: [SequelizeModule.forFeature([Part])],
  controllers: [PartsController],
  providers: [PartsService],
})
export class PartsModule {}
