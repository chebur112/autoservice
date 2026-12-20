import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { Booking } from './booking.model';
import { User } from './user.model';
import { WorkOrder } from './work-order.model';

@Table({ tableName: 'car', timestamps: false })
export class Car extends Model {
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare user_id: number;

  @Column({ type: DataType.STRING(30), allowNull: false })
  declare brand: string;

  @Column({ type: DataType.STRING(30), allowNull: false })
  declare model: string;

  @Column({
    type: DataType.SMALLINT,
    allowNull: false,
    validate: { min: 1900 },
  })
  declare year: number;

  @Column({ type: DataType.STRING(15), allowNull: false, unique: true })
  declare plate: string;

  @Column({ type: DataType.STRING(17), allowNull: true })
  declare vin: string | null;

  @BelongsTo(() => User, { foreignKey: 'user_id', onDelete: 'RESTRICT' })
  declare owner: User;

  @HasMany(() => Booking, { foreignKey: 'car_id', onDelete: 'RESTRICT' })
  declare bookings: Booking[];

  @HasMany(() => WorkOrder, { foreignKey: 'car_id', onDelete: 'RESTRICT' })
  declare orders: WorkOrder[];
}
