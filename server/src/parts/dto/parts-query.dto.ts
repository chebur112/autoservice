import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class PartsQueryDto extends PaginationDto {
  @IsOptional()
  @IsString({ message: 'Строка поиска должна быть строкой' })
  search?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean({ message: 'inStock должно быть true или false' })
  inStock?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Цена «от» должна быть числом' })
  @Min(0, { message: 'Цена «от» не может быть отрицательной' })
  priceFrom?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Цена «до» должна быть числом' })
  @Min(0, { message: 'Цена «до» не может быть отрицательной' })
  priceTo?: number;
}
