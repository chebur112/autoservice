import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { OrderPart } from './order-part.model';

@Table({ tableName: 'part', timestamps: false })
export class Part extends Model {
  @Column({ type: DataType.STRING(100), allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING(30), allowNull: false, unique: true })
  declare article: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
  declare price: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: { min: 0 },
  })
  declare count: number;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare url_image: string | null;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: true })
  declare is_active: boolean;

  @HasMany(() => OrderPart, { foreignKey: 'part_id', onDelete: 'RESTRICT' })
  declare orderItems: OrderPart[];
}
