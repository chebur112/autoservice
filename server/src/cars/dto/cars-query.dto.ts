import { Type } from 'class-transformer';
import { IsInt, IsOptional } from 'class-validator';

export class CarsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Идентификатор владельца должен быть целым числом' })
  userId?: number;
}
