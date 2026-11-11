import { ApiHideProperty } from '@nestjs/swagger';
import { Column, DataType, DefaultScope, HasMany, Model, Table } from 'sequelize-typescript';
import { Role } from '../common/enums/role.enum';
import { Booking } from './booking.model';
import { Car } from './car.model';
import { OrderPhoto } from './order-photo.model';
import { OrderStatusHistory } from './order-status-history.model';
import { WorkOrder } from './work-order.model';

@DefaultScope(() => ({ attributes: { exclude: ['password'] } }))
@Table({ tableName: 'users', timestamps: false })
export class User extends Model {
  @Column({ type: DataType.STRING(50), allowNull: false, unique: true })
  declare username: string;

  @ApiHideProperty()
  @Column({ type: DataType.STRING(150), allowNull: false })
  declare password: string;

  @ApiHideProperty()
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare token_version: number;

  @Column({ type: DataType.ENUM(...Object.values(Role)), allowNull: false })
  declare role: Role;

  @Column({ type: DataType.STRING(30), allowNull: false })
  declare firstname: string;

  @Column({ type: DataType.STRING(30), allowNull: false })
  declare lastname: string;

  @Column({ type: DataType.STRING(30), allowNull: true })
  declare middlename: string | null;

  @Column({ type: DataType.STRING(20), allowNull: false })
  declare phone: string;

  @HasMany(() => Car, { foreignKey: 'user_id', onDelete: 'RESTRICT' })
  declare cars: Car[];

  @HasMany(() => Booking, { foreignKey: 'user_id', onDelete: 'RESTRICT' })
  declare bookings: Booking[];

  @HasMany(() => WorkOrder, { foreignKey: 'master_id', onDelete: 'RESTRICT' })
  declare assignedOrders: WorkOrder[];

  @HasMany(() => WorkOrder, { foreignKey: 'created_by', onDelete: 'RESTRICT' })
  declare createdOrders: WorkOrder[];

  @HasMany(() => OrderStatusHistory, {
    foreignKey: 'changed_by',
    onDelete: 'RESTRICT',
  })
  declare statusChanges: OrderStatusHistory[];

  @HasMany(() => OrderPhoto, { foreignKey: 'uploaded_by', onDelete: 'RESTRICT' })
  declare uploadedPhotos: OrderPhoto[];

  toJSON() {
    const data = super.toJSON();
    delete data.password;
    delete data.token_version;
    return data;
  }
}
