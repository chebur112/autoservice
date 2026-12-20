import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsISO8601, IsOptional } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { OrderStatus } from '../../common/enums/order-status.enum';

export class OrdersQueryDto extends PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Идентификатор автомобиля должен быть целым числом' })
  carId?: number;

  @IsOptional()
  @IsEnum(OrderStatus, { message: 'Неизвестный статус заказа' })
  status?: OrderStatus;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean({ message: 'active должно быть true или false' })
  active?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Идентификатор мастера должен быть целым числом' })
  masterId?: number;

  @IsOptional()
  @IsISO8601({}, { message: 'Дата «с» должна быть в формате ISO 8601' })
  dateFrom?: string;

  @IsOptional()
  @IsISO8601({}, { message: 'Дата «по» должна быть в формате ISO 8601' })
  dateTo?: string;
}
