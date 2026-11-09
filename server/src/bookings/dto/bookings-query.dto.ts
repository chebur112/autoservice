import { IsEnum, IsISO8601, IsOptional } from 'class-validator';
import { BookingStatus } from '../../common/enums/booking-status.enum';

export class BookingsQueryDto {
  @IsOptional()
  @IsEnum(BookingStatus, { message: 'Неизвестный статус заявки' })
  status?: BookingStatus;

  @IsOptional()
  @IsISO8601({}, { message: 'Дата «с» должна быть в формате ISO 8601' })
  dateFrom?: string;

  @IsOptional()
  @IsISO8601({}, { message: 'Дата «по» должна быть в формате ISO 8601' })
  dateTo?: string;
}
