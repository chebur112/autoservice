import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { OrderStatus } from '../common/enums/order-status.enum';
import { Role } from '../common/enums/role.enum';
import { toOffset, toPage } from '../common/dto/pagination.dto';
import { AuthUser } from '../common/types/auth-user';
import { removeUpload } from '../common/utils/files';
import { isStaff } from '../common/utils/is-staff';
import {
  Booking,
  Car,
  OrderPart,
  OrderPhoto,
  OrderServiceItem,
  OrderStatusHistory,
  Part,
  ServiceItem,
  User,
  WorkOrder,
} from '../models';
import { ChangeStatusDto } from './dto/change-status.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersQueryDto } from './dto/orders-query.dto';
import { allowedActions, canEditItems, canTransition, OrderAccess, RuleResult } from './order-status.rules';

@Injectable()
export class OrdersService {
  constructor(
    private readonly sequelize: Sequelize,
    @InjectModel(WorkOrder) private readonly orderModel: typeof WorkOrder,
    @InjectModel(Booking) private readonly bookingModel: typeof Booking,
    @InjectModel(Car) private readonly carModel: typeof Car,
    @InjectModel(User) private readonly userModel: typeof User,
    @InjectModel(OrderPart) private readonly orderPartModel: typeof OrderPart,
    @InjectModel(OrderServiceItem) private readonly orderServiceModel: typeof OrderServiceItem,
    @InjectModel(OrderStatusHistory) private readonly historyModel: typeof OrderStatusHistory,
    @InjectModel(Part) private readonly partModel: typeof Part,
  ) {}

  async findAll(query: OrdersQueryDto, user: AuthUser) {
    const { carId, status, active, masterId, dateFrom, dateTo } = query;
    const { rows, count } = await this.orderModel.findAndCountAll({
      where: {
        ...(carId !== undefined && { car_id: carId }),
        ...(active && { status: { [Op.notIn]: [OrderStatus.ISSUED, OrderStatus.CANCELLED] } }),
        ...(status && { status }),
        ...(masterId && { master_id: masterId }),
        ...((dateFrom || dateTo) && {
          created_at: {
            ...(dateFrom && { [Op.gte]: dateFrom }),
            ...(dateTo && { [Op.lte]: dateTo }),
          },
        }),
        ...(user.role === Role.MASTER && { master_id: user.id }),
      },
      include: [
        {
          model: Car,
          where: user.role === Role.CLIENT ? { user_id: user.id } : undefined,
          include: [{ model: User, as: 'owner' }],
        },
        { model: User, as: 'master' },
      ],
      order: [['created_at', 'DESC']],
      distinct: true,
      ...toOffset(query),
    });
    return toPage(rows, count, query);
  }

  async findOne(id: number, user: AuthUser) {
    const order = await this.orderModel.findByPk(id, {
      include: [
        { model: Car, include: [{ model: User, as: 'owner' }] },
        { model: User, as: 'master' },
        { model: User, as: 'author' },
        Booking,
        { model: OrderServiceItem, include: [ServiceItem] },
        { model: OrderPart, include: [Part] },
        { model: OrderPhoto, include: [{ model: User, as: 'uploader' }] },
        { model: OrderStatusHistory, include: [{ model: User, as: 'author' }] },
      ],
      order: [['history', 'changed_at', 'ASC']],
    });
    if (!order) {
      throw new NotFoundException('Заказ не найден');
    }
    const access = await this.getAccess(order, user);
    this.assertCanView(access, user);
    return { ...order.toJSON(), actions: allowedActions(user.role, order.status, access) };
  }

  async create(dto: CreateOrderDto, user: AuthUser) {
    const orderId = await this.sequelize.transaction(async (transaction) => {
      const carId = await this.resolveCarId(dto, transaction);
      const master = await this.userModel.findByPk(dto.masterId, { transaction });
      if (!master || master.role !== Role.MASTER) {
        throw new NotFoundException('Мастер не найден');
      }

      const order = await this.orderModel.create(
        {
          booking_id: dto.bookingId ?? null,
          car_id: carId,
          master_id: dto.masterId,
          created_by: user.id,
          complaint: dto.complaint,
          mileage: dto.mileage ?? null,
        },
        { transaction },
      );
      await this.addHistory(order.id, OrderStatus.ACCEPTED, user, transaction);
      return order.id;
    });
    return this.findOne(orderId, user);
  }

  async changeStatus(id: number, { status, reason }: ChangeStatusDto, user: AuthUser) {
    await this.sequelize.transaction(async (transaction) => {
      const order = await this.findLocked(id, transaction);
      const access = await this.getAccess(order, user, transaction);
      this.assertCanView(access, user);
      this.assertRule(
        canTransition(user.role, order.status, status, access),
        `Недопустимый переход статуса: ${order.status} → ${status}`,
      );

      if (status === OrderStatus.CANCELLED) {
        if (!reason?.trim()) {
          throw new BadRequestException('Укажите причину отмены заказа');
        }
        await this.returnPartsToStock(order.id, transaction);
      }
      await order.update(
        {
          status,
          ...(status === OrderStatus.ISSUED && { closed_at: new Date() }),
          ...(status === OrderStatus.CANCELLED && { cancel_reason: reason?.trim() }),
        },
        { transaction },
      );
      await this.addHistory(order.id, status, user, transaction);
    });
    return this.findOne(id, user);
  }

  async setDiagnosis(id: number, diagnosis: string, user: AuthUser) {
    const order = await this.orderModel.findByPk(id);
    if (!order) {
      throw new NotFoundException('Заказ не найден');
    }
    const access = await this.getAccess(order, user);
    this.assertCanView(access, user);
    this.assertRule(
      canEditItems(user.role, order.status, access),
      'Заключение можно изменить только в статусе «Диагностика»',
    );
    await order.update({ diagnosis: diagnosis.trim() || null });
    return this.findOne(id, user);
  }

  async remove(id: number) {
    const order = await this.orderModel.findByPk(id, { include: [OrderPhoto] });
    if (!order) {
      throw new NotFoundException('Заказ не найден');
    }
    if (order.status !== OrderStatus.CANCELLED) {
      throw new ConflictException('Удалить можно только отменённый заказ');
    }
    await order.destroy();
    for (const photo of order.photos) {
      await removeUpload(photo.url);
    }
  }

  async findLocked(id: number, transaction: Transaction) {
    const order = await this.orderModel.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!order) {
      throw new NotFoundException('Заказ не найден');
    }
    return order;
  }

  async getAccess(order: WorkOrder, user: AuthUser, transaction?: Transaction): Promise<OrderAccess> {
    const car = order.car ?? (await this.carModel.findByPk(order.car_id, { transaction }));
    const [servicesCount, partsCount] = await Promise.all([
      this.orderServiceModel.count({ where: { order_id: order.id }, transaction }),
      this.orderPartModel.count({ where: { order_id: order.id }, transaction }),
    ]);
    return {
      isOwner: car?.user_id === user.id,
      isAssignedMaster: user.role === Role.MASTER && order.master_id === user.id,
      itemsCount: servicesCount + partsCount,
    };
  }

  assertCanView(access: OrderAccess, user: AuthUser) {
    if (!isStaff(user) && !access.isOwner && !access.isAssignedMaster) {
      throw new ForbiddenException('Нет доступа к этому заказу');
    }
  }

  assertRule(result: RuleResult, invalidMessage: string) {
    if (result === 'forbidden') {
      throw new ForbiddenException('Это действие недоступно для вашей роли');
    }
    if (result === 'invalid') {
      throw new ConflictException(invalidMessage);
    }
  }

  private async resolveCarId(dto: CreateOrderDto, transaction: Transaction) {
    if (dto.bookingId) {
      const booking = await this.bookingModel.findByPk(dto.bookingId, {
        include: [WorkOrder],
        transaction,
      });
      if (!booking) {
        throw new NotFoundException('Заявка не найдена');
      }
      if (booking.status !== BookingStatus.CONFIRMED) {
        throw new ConflictException('Заказ можно создать только из подтверждённой заявки');
      }
      if (booking.order) {
        throw new ConflictException('По этой заявке заказ уже создан');
      }
      return booking.car_id;
    }

    if (!dto.carId) {
      throw new BadRequestException('Укажите заявку (bookingId) или автомобиль (carId)');
    }
    const car = await this.carModel.findByPk(dto.carId, { transaction });
    if (!car) {
      throw new NotFoundException('Автомобиль не найден');
    }
    return car.id;
  }

  private async returnPartsToStock(orderId: number, transaction: Transaction) {
    const items = await this.orderPartModel.findAll({ where: { order_id: orderId }, transaction });
    for (const item of items) {
      await this.partModel.increment('count', {
        by: item.quantity,
        where: { id: item.part_id },
        transaction,
      });
    }
  }

  private addHistory(orderId: number, status: OrderStatus, user: AuthUser, transaction: Transaction) {
    return this.historyModel.create(
      { order_id: orderId, status, changed_by: user.id, changed_at: new Date() },
      { transaction },
    );
  }
}
