import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Booking, Car } from '../models';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

@Module({
  imports: [SequelizeModule.forFeature([Booking, Car])],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}
