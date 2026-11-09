import { IsEnum } from 'class-validator';
import { OrderStatus } from '../../common/enums/order-status.enum';

export class ChangeStatusDto {
  @IsEnum(OrderStatus, { message: 'Неизвестный статус заказа' })
  status!: OrderStatus;
}
