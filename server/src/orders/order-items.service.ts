import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { OrderStatus } from '../common/enums/order-status.enum';
import { AuthUser } from '../common/types/auth-user';
import { removeUpload, toUploadUrl } from '../common/utils/files';
import { isStaff } from '../common/utils/is-staff';
import { OrderPart, OrderPhoto, OrderServiceItem, Part, ServiceItem, WorkOrder } from '../models';
import { AddPartDto, AddServiceDto } from './dto/add-item.dto';
import { canEditItems } from './order-status.rules';
import { calcTotal } from './order-total.util';
import { OrdersService } from './orders.service';

@Injectable()
export class OrderItemsService {
  constructor(
    private readonly sequelize: Sequelize,
    private readonly ordersService: OrdersService,
    @InjectModel(WorkOrder) private readonly orderModel: typeof WorkOrder,
    @InjectModel(ServiceItem) private readonly serviceItemModel: typeof ServiceItem,
    @InjectModel(Part) private readonly partModel: typeof Part,
    @InjectModel(OrderServiceItem) private readonly orderServiceModel: typeof OrderServiceItem,
    @InjectModel(OrderPart) private readonly orderPartModel: typeof OrderPart,
    @InjectModel(OrderPhoto) private readonly photoModel: typeof OrderPhoto,
  ) {}

  async addService(orderId: number, { serviceId, quantity }: AddServiceDto, user: AuthUser) {
    await this.sequelize.transaction(async (transaction) => {
      await this.lockForEditing(orderId, user, transaction);
      const service = await this.serviceItemModel.findByPk(serviceId, { transaction });
      if (!service) {
        throw new NotFoundException('Услуга не найдена');
      }
      if (!service.is_active) {
        throw new ConflictException('Услуга неактивна и не может быть добавлена в заказ');
      }

      const item = await this.orderServiceModel.findOne({
        where: { order_id: orderId, service_id: serviceId },
        transaction,
      });
      if (item) {
        await item.increment('quantity', { by: quantity, transaction });
      } else {
        await this.orderServiceModel.create(
          { order_id: orderId, service_id: serviceId, quantity, price: service.price },
          { transaction },
        );
      }
      await this.recalculateTotal(orderId, transaction);
    });
    return this.ordersService.findOne(orderId, user);
  }

  async removeService(orderId: number, itemId: number, user: AuthUser) {
    await this.sequelize.transaction(async (transaction) => {
      await this.lockForEditing(orderId, user, transaction);
      const item = await this.orderServiceModel.findOne({
        where: { id: itemId, order_id: orderId },
        transaction,
      });
      if (!item) {
        throw new NotFoundException('Позиция заказа не найдена');
      }
      await item.destroy({ transaction });
      await this.recalculateTotal(orderId, transaction);
    });
    return this.ordersService.findOne(orderId, user);
  }

  async addPart(orderId: number, { partId, quantity }: AddPartDto, user: AuthUser) {
    await this.sequelize.transaction(async (transaction) => {
      await this.lockForEditing(orderId, user, transaction);
      const part = await this.partModel.findByPk(partId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!part) {
        throw new NotFoundException('Запчасть не найдена');
      }
      if (!part.is_active) {
        throw new ConflictException('Запчасть неактивна и не может быть добавлена в заказ');
      }
      if (part.count < quantity) {
        throw new ConflictException(`Недостаточно запчастей на складе: доступно ${part.count} шт.`);
      }

      await part.decrement('count', { by: quantity, transaction });
      const item = await this.orderPartModel.findOne({
        where: { order_id: orderId, part_id: partId },
        transaction,
      });
      if (item) {
        await item.increment('quantity', { by: quantity, transaction });
      } else {
        await this.orderPartModel.create(
          { order_id: orderId, part_id: partId, quantity, price: part.price },
          { transaction },
        );
      }
      await this.recalculateTotal(orderId, transaction);
    });
    return this.ordersService.findOne(orderId, user);
  }

  async removePart(orderId: number, itemId: number, user: AuthUser) {
    await this.sequelize.transaction(async (transaction) => {
      await this.lockForEditing(orderId, user, transaction);
      const item = await this.orderPartModel.findOne({
        where: { id: itemId, order_id: orderId },
        transaction,
      });
      if (!item) {
        throw new NotFoundException('Позиция заказа не найдена');
      }
      await this.partModel.increment('count', {
        by: item.quantity,
        where: { id: item.part_id },
        transaction,
      });
      await item.destroy({ transaction });
      await this.recalculateTotal(orderId, transaction);
    });
    return this.ordersService.findOne(orderId, user);
  }

  async addPhoto(orderId: number, file: Express.Multer.File, user: AuthUser) {
    const url = toUploadUrl(file, 'orders');
    try {
      const order = await this.findOrder(orderId);
      const access = await this.ordersService.getAccess(order, user);
      if (!access.isAssignedMaster) {
        throw new ForbiddenException('Загружать фото может только мастер этого заказа');
      }
      if (order.status !== OrderStatus.DIAGNOSTICS) {
        throw new ConflictException('Фото можно загрузить только в статусе «Диагностика»');
      }
      return await this.photoModel.create({ order_id: orderId, url, uploaded_by: user.id });
    } catch (error) {
      await removeUpload(url);
      throw error;
    }
  }

  async removePhoto(orderId: number, photoId: number, user: AuthUser) {
    const order = await this.findOrder(orderId);
    const access = await this.ordersService.getAccess(order, user);
    if (!isStaff(user) && !access.isAssignedMaster) {
      throw new ForbiddenException('Удалять фото может мастер заказа, приёмщик или администратор');
    }
    const photo = await this.photoModel.findOne({ where: { id: photoId, order_id: orderId } });
    if (!photo) {
      throw new NotFoundException('Фото не найдено');
    }
    await photo.destroy();
    await removeUpload(photo.url);
  }

  private async lockForEditing(orderId: number, user: AuthUser, transaction: Transaction) {
    const order = await this.ordersService.findLocked(orderId, transaction);
    const access = await this.ordersService.getAccess(order, user, transaction);
    this.ordersService.assertCanView(access, user);
    this.ordersService.assertRule(
      canEditItems(user.role, order.status, access),
      'Позиции можно менять только в статусе «Диагностика»',
    );
  }

  private async recalculateTotal(orderId: number, transaction: Transaction) {
    const [services, parts] = await Promise.all([
      this.orderServiceModel.findAll({ where: { order_id: orderId }, transaction }),
      this.orderPartModel.findAll({ where: { order_id: orderId }, transaction }),
    ]);
    await this.orderModel.update(
      { total: calcTotal(services, parts) },
      { where: { id: orderId }, transaction },
    );
  }

  private async findOrder(orderId: number) {
    const order = await this.orderModel.findByPk(orderId);
    if (!order) {
      throw new NotFoundException('Заказ не найден');
    }
    return order;
  }
}
