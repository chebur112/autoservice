import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { User } from './user.model';
import { WorkOrder } from './work-order.model';

@Table({ tableName: 'order_photo', timestamps: false })
export class OrderPhoto extends Model {
  @ForeignKey(() => WorkOrder)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare order_id: number;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare url: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare uploaded_by: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare uploaded_at: Date;

  @BelongsTo(() => WorkOrder, { foreignKey: 'order_id', onDelete: 'CASCADE' })
  declare order: WorkOrder;

  @BelongsTo(() => User, { foreignKey: 'uploaded_by', onDelete: 'RESTRICT' })
  declare uploader: User;
}
