import { Booking } from './booking.model';
import { Car } from './car.model';
import { OrderPart } from './order-part.model';
import { OrderPhoto } from './order-photo.model';
import { OrderServiceItem } from './order-service.model';
import { OrderStatusHistory } from './order-status-history.model';
import { Part } from './part.model';
import { ServiceItem } from './service.model';
import { User } from './user.model';
import { WorkOrder } from './work-order.model';

export {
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
};

export const models = [
  User,
  Car,
  ServiceItem,
  Part,
  Booking,
  WorkOrder,
  OrderServiceItem,
  OrderPart,
  OrderStatusHistory,
  OrderPhoto,
];
