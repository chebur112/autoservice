import { IsInt, IsISO8601, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateBookingDto {
  @IsInt({ message: 'Идентификатор автомобиля должен быть целым числом' })
  carId!: number;

  @IsISO8601({}, { message: 'Укажите желаемые дату и время в формате ISO 8601' })
  desiredAt!: string;

  @IsOptional()
  @IsString({ message: 'Комментарий должен быть строкой' })
  @MaxLength(1000, { message: 'Комментарий должен быть не длиннее 1000 символов' })
  comment?: string;
}
