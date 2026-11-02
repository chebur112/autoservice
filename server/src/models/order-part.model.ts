import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { Part } from './part.model';
import { WorkOrder } from './work-order.model';

@Table({
  tableName: 'order_part',
  timestamps: false,
  indexes: [{ unique: true, fields: ['order_id', 'part_id'] }],
})
export class OrderPart extends Model {
  @ForeignKey(() => WorkOrder)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare order_id: number;

  @ForeignKey(() => Part)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare part_id: number;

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

  @BelongsTo(() => Part, { foreignKey: 'part_id', onDelete: 'RESTRICT' })
  declare part: Part;
}
