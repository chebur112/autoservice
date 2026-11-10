import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { OrderStatus } from '../common/enums/order-status.enum';
import { Booking } from './booking.model';
import { Car } from './car.model';
import { OrderPart } from './order-part.model';
import { OrderPhoto } from './order-photo.model';
import { OrderServiceItem } from './order-service.model';
import { OrderStatusHistory } from './order-status-history.model';
import { User } from './user.model';

@Table({ tableName: 'work_order', timestamps: false })
export class WorkOrder extends Model {
  @ForeignKey(() => Booking)
  @Column({ type: DataType.INTEGER, allowNull: true, unique: true })
  declare booking_id: number | null;

  @ForeignKey(() => Car)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare car_id: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare master_id: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare created_by: number;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare complaint: string;

  @Column({ type: DataType.INTEGER, allowNull: true, validate: { min: 0 } })
  declare mileage: number | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare diagnosis: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare cancel_reason: string | null;

  @Column({
    type: DataType.ENUM(...Object.values(OrderStatus)),
    allowNull: false,
    defaultValue: OrderStatus.ACCEPTED,
  })
  declare status: OrderStatus;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false, defaultValue: 0 })
  declare total: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare created_at: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  declare closed_at: Date | null;

  @BelongsTo(() => Booking, { foreignKey: 'booking_id', onDelete: 'SET NULL' })
  declare booking: Booking | null;

  @BelongsTo(() => Car, { foreignKey: 'car_id', onDelete: 'RESTRICT' })
  declare car: Car;

  @BelongsTo(() => User, { foreignKey: 'master_id', onDelete: 'RESTRICT' })
  declare master: User;

  @BelongsTo(() => User, { foreignKey: 'created_by', onDelete: 'RESTRICT' })
  declare author: User;

  @HasMany(() => OrderServiceItem, { foreignKey: 'order_id', onDelete: 'CASCADE' })
  declare services: OrderServiceItem[];

  @HasMany(() => OrderPart, { foreignKey: 'order_id', onDelete: 'CASCADE' })
  declare parts: OrderPart[];

  @HasMany(() => OrderStatusHistory, {
    foreignKey: 'order_id',
    onDelete: 'CASCADE',
  })
  declare history: OrderStatusHistory[];

  @HasMany(() => OrderPhoto, { foreignKey: 'order_id', onDelete: 'CASCADE' })
  declare photos: OrderPhoto[];
}
