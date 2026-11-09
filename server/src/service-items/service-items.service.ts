import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ForeignKeyConstraintError } from 'sequelize';
import { Role } from '../common/enums/role.enum';
import { AuthUser } from '../common/types/auth-user';
import { ServiceItem } from '../models';
import { CreateServiceItemDto } from './dto/create-service-item.dto';
import { UpdateServiceItemDto } from './dto/update-service-item.dto';

@Injectable()
export class ServiceItemsService {
  constructor(@InjectModel(ServiceItem) private readonly serviceItemModel: typeof ServiceItem) {}

  findAll(user?: AuthUser) {
    return this.serviceItemModel.findAll({
      where: user?.role === Role.ADMIN ? {} : { is_active: true },
      order: [['name', 'ASC']],
    });
  }

  async create(dto: CreateServiceItemDto) {
    const item = await this.serviceItemModel.create({ ...dto });
    return item.reload();
  }

  async update(id: number, dto: UpdateServiceItemDto) {
    const item = await this.findById(id);
    await item.update(dto);
    return item.reload();
  }

  async remove(id: number) {
    const item = await this.findById(id);
    try {
      await item.destroy();
    } catch (error) {
      if (error instanceof ForeignKeyConstraintError) {
        throw new ConflictException(
          'Услуга уже использована в заказах. Чтобы скрыть её, установите is_active = false',
        );
      }
      throw error;
    }
  }

  private async findById(id: number) {
    const item = await this.serviceItemModel.findByPk(id);
    if (!item) {
      throw new NotFoundException('Услуга не найдена');
    }
    return item;
  }
}
