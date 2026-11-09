import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { User } from '../models';
import { CreateClientDto } from './dto/create-client.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User) private readonly userModel: typeof User) {}

  async create(dto: CreateClientDto, role: Role) {
    const existing = await this.userModel.findOne({ where: { username: dto.username } });
    if (existing) {
      throw new ConflictException('Пользователь с таким логином уже существует');
    }
    const password = await bcrypt.hash(dto.password, 10);
    return this.userModel.create({ ...dto, password, role });
  }
}
