import sequelize from '../index';
import User from './User';
import { DataTypes, Model } from 'sequelize';

export enum OrderStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  PAID = 'paid',
  CANCELLED = 'cancelled',
}

export interface OrderAttrs {
  id: string;
  userId: string;
  number: string;
  status: OrderStatus;
  total: number;
  currency: string;
}

export interface OrderCreation extends Omit<OrderAttrs, 'id'> {}

export class Order extends Model<OrderAttrs, OrderCreation> implements OrderAttrs {
  public id!: string;
  public userId!: string;
  public number!: string;
  public status!: OrderStatus;
  public total!: number;
  public currency!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt!: Date | null;

  // Association properties
  public user?: User;
}

Order.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    number: {
      type: DataTypes.STRING(32),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
        len: [1, 32],
      },
    },
    status: {
      type: DataTypes.ENUM(...Object.values(OrderStatus)),
      allowNull: false,
      defaultValue: OrderStatus.DRAFT,
    },
    total: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    currency: {
      type: DataTypes.STRING(8),
      allowNull: false,
      defaultValue: 'USD',
      validate: {
        len: [1, 8],
      },
    },
  },
  {
    sequelize,
    tableName: 'orders',
    timestamps: true,
    paranoid: true, // enables soft delete (deletedAt)
    indexes: [
      {
        fields: ['userId'],
      },
      {
        fields: ['number'],
        unique: true,
      },
      {
        fields: ['status'],
      },
      {
        fields: ['createdAt'],
      },
    ],
  }
);

export default Order;
