import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcrypt';
import { Op } from 'sequelize';
import { toOffset, toPage } from '../common/dto/pagination.dto';
import { Role } from '../common/enums/role.enum';
import { AuthUser } from '../common/types/auth-user';
import { User } from '../models';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersQueryDto } from './dto/users-query.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User) private readonly userModel: typeof User) {}

  async findAll(query: UsersQueryDto, currentUser: AuthUser) {
    const visibleRoles =
      currentUser.role === Role.RECEPTIONIST ? [Role.CLIENT, Role.MASTER] : Object.values(Role);
    const roles = query.role ? visibleRoles.filter((role) => role === query.role) : visibleRoles;
    const search = query.search && {
      [Op.or]: ['username', 'firstname', 'lastname', 'middlename'].map((field) => ({
        [field]: { [Op.iLike]: `%${query.search}%` },
      })),
    };

    const { rows, count } = await this.userModel.findAndCountAll({
      where: { role: roles, ...search },
      order: [['id', 'ASC']],
      ...toOffset(query),
    });
    return toPage(rows, count, query);
  }

  async create(dto: CreateClientDto, role: Role) {
    const existing = await this.userModel.findOne({ where: { username: dto.username } });
    if (existing) {
      throw new ConflictException('Пользователь с таким логином уже существует');
    }
    const password = await bcrypt.hash(dto.password, 10);
    return this.userModel.create({ ...dto, password, role });
  }

  async update(id: number, dto: UpdateUserDto, currentUser: AuthUser) {
    if (id === currentUser.id && dto.role && dto.role !== Role.ADMIN) {
      throw new ConflictException('Нельзя снять с себя роль администратора');
    }
    const user = await this.findById(id);
    const password = dto.password && (await bcrypt.hash(dto.password, 10));
    return user.update({
      ...dto,
      ...(password && { password, token_version: user.token_version + 1 }),
    });
  }

  async updateClient(id: number, dto: UpdateClientDto) {
    const user = await this.findById(id);
    if (user.role !== Role.CLIENT) {
      throw new NotFoundException('Клиент не найден');
    }
    return user.update(dto);
  }

  async remove(id: number, currentUser: AuthUser) {
    if (id === currentUser.id) {
      throw new ConflictException('Нельзя удалить собственную учётную запись');
    }
    const user = await this.findById(id);
    await user.destroy();
  }

  private async findById(id: number) {
    const user = await this.userModel.findByPk(id);
    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }
    return user;
  }
}
