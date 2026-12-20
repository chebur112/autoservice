import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { OrderStatus } from '../common/enums/order-status.enum';
import { User } from './user.model';
import { WorkOrder } from './work-order.model';

@Table({ tableName: 'order_status_history', timestamps: false })
export class OrderStatusHistory extends Model {
  @ForeignKey(() => WorkOrder)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare order_id: number;

  @Column({
    type: DataType.ENUM(...Object.values(OrderStatus)),
    allowNull: false,
  })
  declare status: OrderStatus;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare changed_by: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare changed_at: Date;

  @BelongsTo(() => WorkOrder, { foreignKey: 'order_id', onDelete: 'CASCADE' })
  declare order: WorkOrder;

  @BelongsTo(() => User, { foreignKey: 'changed_by', onDelete: 'RESTRICT' })
  declare author: User;
}
