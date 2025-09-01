import { DataTypes } from 'sequelize';

export default {
  up: async (queryInterface: any) => {
    await queryInterface.createTable('orders', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      number: {
        type: DataTypes.STRING(32),
        allowNull: false,
        unique: true,
      },
      status: {
        type: DataTypes.ENUM('draft', 'pending', 'paid', 'cancelled'),
        allowNull: false,
        defaultValue: 'draft',
      },
      total: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING(8),
        allowNull: false,
        defaultValue: 'USD',
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex('orders', ['userId']);
    await queryInterface.addIndex('orders', ['status']);
    await queryInterface.addIndex('orders', ['createdAt']);
    await queryInterface.addIndex('orders', ['number'], { unique: true });
  },

  down: async (queryInterface: any) => {
    await queryInterface.dropTable('orders');
  },
};
