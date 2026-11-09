import { IsInt, IsOptional, IsString, Length, Matches, Max, Min } from 'class-validator';

export class CreateCarDto {
  @IsString({ message: 'Марка должна быть строкой' })
  @Length(1, 30, { message: 'Марка должна содержать от 1 до 30 символов' })
  brand!: string;

  @IsString({ message: 'Модель должна быть строкой' })
  @Length(1, 30, { message: 'Модель должна содержать от 1 до 30 символов' })
  model!: string;

  @IsInt({ message: 'Год выпуска должен быть целым числом' })
  @Min(1900, { message: 'Год выпуска должен быть не раньше 1900' })
  @Max(new Date().getFullYear() + 1, { message: 'Год выпуска не может быть в будущем' })
  year!: number;

  @IsString({ message: 'Госномер должен быть строкой' })
  @Length(1, 15, { message: 'Госномер должен содержать от 1 до 15 символов' })
  plate!: string;

  @IsOptional()
  @Matches(/^[A-HJ-NPR-Z0-9]{17}$/i, {
    message: 'VIN должен содержать 17 латинских букв и цифр (без I, O, Q)',
  })
  vin?: string;

  @IsOptional()
  @IsInt({ message: 'Идентификатор владельца должен быть целым числом' })
  userId?: number;
}
