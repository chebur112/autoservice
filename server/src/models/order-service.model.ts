import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { ServiceItem } from './service.model';
import { WorkOrder } from './work-order.model';

// Название OrderServiceItem, чтобы не путать с OrdersService из NestJS
@Table({
  tableName: 'order_service',
  timestamps: false,
  indexes: [{ unique: true, fields: ['order_id', 'service_id'] }],
})
export class OrderServiceItem extends Model {
  @ForeignKey(() => WorkOrder)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare order_id: number;

  @ForeignKey(() => ServiceItem)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare service_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    validate: { min: 1 },
  })
  declare quantity: number;

  // Цена на момент добавления: изменение прайса не должно менять старые заказы
  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
  declare price: string;

  @BelongsTo(() => WorkOrder, { foreignKey: 'order_id', onDelete: 'CASCADE' })
  declare order: WorkOrder;

  @BelongsTo(() => ServiceItem, {
    foreignKey: 'service_id',
    onDelete: 'RESTRICT',
  })
  declare service: ServiceItem;
}
