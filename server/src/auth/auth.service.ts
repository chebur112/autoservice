import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { JwtPayload } from '../common/types/auth-user';
import { User } from '../models';
import { CreateClientDto } from '../users/dto/create-client.dto';
import { UsersService } from '../users/users.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User) private readonly userModel: typeof User,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: CreateClientDto) {
    const user = await this.usersService.create(dto, Role.CLIENT);
    return this.buildResponse(user);
  }

  async login({ username, password }: LoginDto) {
    const user = await this.userModel.unscoped().findOne({ where: { username } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }
    return this.buildResponse(user);
  }

  async me(id: number) {
    const user = await this.userModel.findByPk(id);
    if (!user) {
      throw new UnauthorizedException('Пользователь не найден');
    }
    return user;
  }

  async updateProfile(id: number, dto: UpdateProfileDto) {
    const user = await this.me(id);
    return user.update(dto);
  }

  async changePassword(id: number, { currentPassword, newPassword }: ChangePasswordDto) {
    const user = await this.userModel.unscoped().findByPk(id);
    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      throw new BadRequestException('Текущий пароль указан неверно');
    }
    await user.update({
      password: await bcrypt.hash(newPassword, 10),
      token_version: user.token_version + 1,
    });
  }

  private async buildResponse(user: User) {
    const payload: JwtPayload = { sub: user.id, ver: user.token_version };
    return { token: await this.jwtService.signAsync(payload), user };
  }
}
