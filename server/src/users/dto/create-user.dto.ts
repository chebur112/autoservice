import { IsEnum } from 'class-validator';
import { Role } from '../../common/enums/role.enum';
import { CreateClientDto } from './create-client.dto';

export class CreateUserDto extends CreateClientDto {
  @IsEnum(Role, { message: 'Роль должна быть одной из: client, receptionist, master, admin' })
  role!: Role;
}
