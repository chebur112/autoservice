import { IsInt, IsOptional, IsString, Length } from 'class-validator';

export class CreateOrderDto {
  @IsOptional()
  @IsInt({ message: 'Идентификатор заявки должен быть целым числом' })
  bookingId?: number;

  @IsOptional()
  @IsInt({ message: 'Идентификатор автомобиля должен быть целым числом' })
  carId?: number;

  @IsInt({ message: 'Укажите мастера (masterId)' })
  masterId!: number;

  @IsString({ message: 'Описание проблемы должно быть строкой' })
  @Length(1, 2000, { message: 'Опишите проблему (до 2000 символов)' })
  complaint!: string;
}
