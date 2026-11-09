import { IsInt, Max, Min } from 'class-validator';

export class AddServiceDto {
  @IsInt({ message: 'Идентификатор услуги должен быть целым числом' })
  serviceId!: number;

  @IsInt({ message: 'Количество должно быть целым числом' })
  @Min(1, { message: 'Количество должно быть не меньше 1' })
  @Max(1000, { message: 'Количество должно быть не больше 1000' })
  quantity!: number;
}

export class AddPartDto {
  @IsInt({ message: 'Идентификатор запчасти должен быть целым числом' })
  partId!: number;

  @IsInt({ message: 'Количество должно быть целым числом' })
  @Min(1, { message: 'Количество должно быть не меньше 1' })
  @Max(1000, { message: 'Количество должно быть не больше 1000' })
  quantity!: number;
}
