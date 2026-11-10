import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { OrderStatus } from '../../common/enums/order-status.enum';

export class ChangeStatusDto {
  @IsEnum(OrderStatus, { message: 'Неизвестный статус заказа' })
  status!: OrderStatus;

  @IsOptional()
  @IsString({ message: 'Причина отмены должна быть строкой' })
  @MaxLength(255, { message: 'Причина отмены должна быть не длиннее 255 символов' })
  reason?: string;
}
