import { IsBoolean, IsInt, IsNumber, IsOptional, IsString, Length, Max, Min } from 'class-validator';

export class CreatePartDto {
  @IsString({ message: 'Название должно быть строкой' })
  @Length(1, 100, { message: 'Название должно содержать от 1 до 100 символов' })
  name!: string;

  @IsString({ message: 'Артикул должен быть строкой' })
  @Length(1, 30, { message: 'Артикул должен содержать от 1 до 30 символов' })
  article!: string;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Цена должна быть числом не более чем с 2 знаками после запятой' })
  @Min(0, { message: 'Цена не может быть отрицательной' })
  @Max(99999999.99, { message: 'Цена слишком большая' })
  price!: number;

  @IsOptional()
  @IsInt({ message: 'Остаток должен быть целым числом' })
  @Min(0, { message: 'Остаток не может быть отрицательным' })
  count?: number;

  @IsOptional()
  @IsBoolean({ message: 'is_active должно быть true или false' })
  is_active?: boolean;
}
