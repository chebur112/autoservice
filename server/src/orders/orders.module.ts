import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import {
  Booking,
  Car,
  OrderPart,
  OrderPhoto,
  OrderServiceItem,
  OrderStatusHistory,
  Part,
  ServiceItem,
  User,
  WorkOrder,
} from '../models';
import { OrderItemsService } from './order-items.service';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [
    SequelizeModule.forFeature([
      WorkOrder,
      Booking,
      Car,
      User,
      OrderServiceItem,
      OrderPart,
      OrderStatusHistory,
      OrderPhoto,
      Part,
      ServiceItem,
    ]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, OrderItemsService],
})
export class OrdersModule {}
