import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { OrderServiceItem } from './order-service.model';

// Название ServiceItem, чтобы не путать услугу автосервиса с сервисом NestJS
@Table({ tableName: 'service', timestamps: false })
export class ServiceItem extends Model {
  @Column({ type: DataType.STRING(100), allowNull: false, unique: true })
  declare name: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
  declare price: string;

  @Column({ type: DataType.DECIMAL(4, 1), allowNull: true })
  declare norm_hours: string | null;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: true })
  declare is_active: boolean;

  @HasMany(() => OrderServiceItem, { foreignKey: 'service_id', onDelete: 'RESTRICT' })
  declare orderItems: OrderServiceItem[];
}
