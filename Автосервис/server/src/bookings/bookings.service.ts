import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { toOffset, toPage } from '../common/dto/pagination.dto';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { AuthUser } from '../common/types/auth-user';
import { isStaff } from '../common/utils/is-staff';
import { Booking, Car, User, WorkOrder } from '../models';
import { BookingsQueryDto } from './dto/bookings-query.dto';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking) private readonly bookingModel: typeof Booking,
    @InjectModel(Car) private readonly carModel: typeof Car,
  ) {}

  async findAll(query: BookingsQueryDto, user: AuthUser) {
    const { status, dateFrom, dateTo } = query;
    const { rows, count } = await this.bookingModel.findAndCountAll({
      where: {
        ...(!isStaff(user) && { user_id: user.id }),
        ...(status && { status }),
        ...((dateFrom || dateTo) && {
          desired_at: {
            ...(dateFrom && { [Op.gte]: dateFrom }),
            ...(dateTo && { [Op.lte]: dateTo }),
          },
        }),
      },
      include: [Car, { model: User, as: 'client' }, WorkOrder],
      order: [['desired_at', 'DESC']],
      distinct: true,
      ...toOffset(query),
    });
    return toPage(rows, count, query);
  }

  async create({ carId, desiredAt, comment }: CreateBookingDto, user: AuthUser) {
    const car = await this.carModel.findByPk(carId);
    if (!car || car.user_id !== user.id) {
      throw new NotFoundException('Автомобиль не найден среди ваших автомобилей');
    }
    if (new Date(desiredAt) <= new Date()) {
      throw new BadRequestException('Желаемые дата и время должны быть в будущем');
    }
    return this.bookingModel.create({
      user_id: user.id,
      car_id: carId,
      desired_at: desiredAt,
      comment,
    });
  }

  async cancel(id: number, user: AuthUser) {
    const booking = await this.findById(id);
    if (booking.user_id !== user.id) {
      throw new ForbiddenException('Нельзя отменить чужую заявку');
    }
    return this.changeStatus(booking, BookingStatus.CANCELLED);
  }

  async confirm(id: number) {
    const booking = await this.findById(id);
    if (booking.status === BookingStatus.PENDING && booking.desired_at <= new Date()) {
      throw new ConflictException('Время визита уже прошло: отклоните заявку с причиной');
    }
    return this.changeStatus(booking, BookingStatus.CONFIRMED);
  }

  async reject(id: number, reason: string) {
    return this.changeStatus(await this.findById(id), BookingStatus.REJECTED, reason);
  }

  private async changeStatus(booking: Booking, status: BookingStatus, rejectReason?: string) {
    if (booking.status !== BookingStatus.PENDING) {
      throw new ConflictException('Изменить можно только заявку в статусе «Ожидает» (pending)');
    }
    return booking.update({ status, reject_reason: rejectReason ?? null });
  }

  private async findById(id: number) {
    const booking = await this.bookingModel.findByPk(id);
    if (!booking) {
      throw new NotFoundException('Заявка не найдена');
    }
    return booking;
  }
}
