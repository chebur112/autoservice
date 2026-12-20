import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Role } from '../common/enums/role.enum';
import { AuthUser } from '../common/types/auth-user';
import { isStaff } from '../common/utils/is-staff';
import { Car, User } from '../models';
import { CarsQueryDto } from './dto/cars-query.dto';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';

@Injectable()
export class CarsService {
  constructor(
    @InjectModel(Car) private readonly carModel: typeof Car,
    @InjectModel(User) private readonly userModel: typeof User,
  ) {}

  findAll(query: CarsQueryDto, user: AuthUser) {
    const ownerId = isStaff(user) ? query.userId : user.id;
    return this.carModel.findAll({
      where: ownerId ? { user_id: ownerId } : {},
      include: [{ model: User, as: 'owner' }],
      order: [['id', 'ASC']],
    });
  }

  async create({ userId, ...dto }: CreateCarDto, user: AuthUser) {
    const ownerId = isStaff(user) ? userId : user.id;
    if (!ownerId) {
      throw new BadRequestException('Укажите владельца автомобиля (userId)');
    }
    const owner = await this.userModel.findByPk(ownerId);
    if (!owner || owner.role !== Role.CLIENT) {
      throw new NotFoundException('Клиент не найден');
    }
    return this.carModel.create({ ...dto, user_id: ownerId });
  }

  async update(id: number, dto: UpdateCarDto, user: AuthUser) {
    const car = await this.findAccessible(id, user);
    return car.update(dto);
  }

  async remove(id: number, user: AuthUser) {
    const car = await this.findAccessible(id, user);
    await car.destroy();
  }

  private async findAccessible(id: number, user: AuthUser) {
    const car = await this.carModel.findByPk(id);
    if (!car) {
      throw new NotFoundException('Автомобиль не найден');
    }
    if (!isStaff(user) && car.user_id !== user.id) {
      throw new ForbiddenException('Нет доступа к чужому автомобилю');
    }
    return car;
  }
}
