import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasOne,
  Model,
  Table,
} from 'sequelize-typescript';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { Car } from './car.model';
import { User } from './user.model';
import { WorkOrder } from './work-order.model';

@Table({ tableName: 'booking', timestamps: false })
export class Booking extends Model {
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare user_id: number;

  @ForeignKey(() => Car)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare car_id: number;

  @Column({ type: DataType.DATE, allowNull: false })
  declare desired_at: Date;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare comment: string | null;

  @Column({
    type: DataType.ENUM(...Object.values(BookingStatus)),
    allowNull: false,
    defaultValue: BookingStatus.PENDING,
  })
  declare status: BookingStatus;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare reject_reason: string | null;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare created_at: Date;

  @BelongsTo(() => User, { foreignKey: 'user_id', onDelete: 'RESTRICT' })
  declare client: User;

  @BelongsTo(() => Car, { foreignKey: 'car_id', onDelete: 'RESTRICT' })
  declare car: Car;

  @HasOne(() => WorkOrder, { foreignKey: 'booking_id', onDelete: 'SET NULL' })
  declare order: WorkOrder | null;
}
