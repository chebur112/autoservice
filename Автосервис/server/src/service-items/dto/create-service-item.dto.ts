import { IsBoolean, IsNumber, IsOptional, IsString, Length, Max, Min } from 'class-validator';

export class CreateServiceItemDto {
  @IsString({ message: 'Название должно быть строкой' })
  @Length(1, 100, { message: 'Название должно содержать от 1 до 100 символов' })
  name!: string;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Цена должна быть числом не более чем с 2 знаками после запятой' })
  @Min(0, { message: 'Цена не может быть отрицательной' })
  @Max(99999999.99, { message: 'Цена слишком большая' })
  price!: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 1 }, { message: 'Нормо-часы должны быть числом с 1 знаком после запятой' })
  @Min(0, { message: 'Нормо-часы не могут быть отрицательными' })
  @Max(999.9, { message: 'Нормо-часы должны быть не больше 999.9' })
  norm_hours?: number;

  @IsOptional()
  @IsBoolean({ message: 'is_active должно быть true или false' })
  is_active?: boolean;
}
