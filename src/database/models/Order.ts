import {
  Table,
  Column,
  Model,
  DataType,
  CreatedAt,
  UpdatedAt,
  DeletedAt,
  BelongsTo,
  HasMany,
  ForeignKey,
} from 'sequelize-typescript';
import User from './User';
import { OrderItem } from './OrderItem';

export enum OrderStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

@Table({
  tableName: 'order',
  timestamps: true,
  paranoid: true,
})
export class Order extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  override id!: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  userId!: string;

  @Column({
    type: DataType.STRING(32),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true,
      len: [1, 32],
    },
  })
  orderNumber!: string;

  @Column({
    type: DataType.ENUM(...Object.values(OrderStatus)),
    allowNull: false,
    defaultValue: OrderStatus.DRAFT,
  })
  status!: OrderStatus;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.0,
    validate: {
      min: 0,
    },
  })
  totalAmount!: number;

  @Column({
    type: DataType.STRING(3),
    allowNull: false,
    defaultValue: 'USD',
    validate: {
      len: [1, 3],
    },
  })
  currency!: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  shippingAddress!: string | null;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  billingAddress!: string | null;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  notes!: string | null;

  @CreatedAt
  override createdAt!: Date;

  @UpdatedAt
  override updatedAt!: Date;

  @DeletedAt
  override deletedAt?: Date;

  // Associations
  @BelongsTo(() => User, { foreignKey: 'userId', as: 'user' })
  user!: User;

  @HasMany(() => OrderItem, { foreignKey: 'orderId', as: 'orderItems' })
  orderItems!: OrderItem[];
}

export default Order;
