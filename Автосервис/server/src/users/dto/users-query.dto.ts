import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { Role } from '../../common/enums/role.enum';

export class UsersQueryDto extends PaginationDto {
  @IsOptional()
  @IsEnum(Role, { message: 'Неизвестная роль' })
  role?: Role;

  @IsOptional()
  @IsString({ message: 'Строка поиска должна быть строкой' })
  search?: string;
}
