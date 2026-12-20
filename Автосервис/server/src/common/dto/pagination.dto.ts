import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Номер страницы должен быть целым числом' })
  @Min(1, { message: 'Номер страницы должен быть не меньше 1' })
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Размер страницы должен быть целым числом' })
  @Min(1, { message: 'Размер страницы должен быть не меньше 1' })
  @Max(50, { message: 'Размер страницы должен быть не больше 50' })
  limit: number = 10;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export function toPage<T>(items: T[], total: number, { page, limit }: PaginationDto): Page<T> {
  return { items, total, page, limit, pages: Math.ceil(total / limit) };
}

export function toOffset({ page, limit }: PaginationDto) {
  return { offset: (page - 1) * limit, limit };
}
