export default {
  up: async (queryInterface: any) => {
    await queryInterface.bulkInsert('products', [
      {
        id: '660e8400-e29b-41d4-a716-446655440001',
        name: 'Laptop',
        description: 'High-performance laptop for work and gaming',
        price: 999.99,
        stock: 50,
        category: 'Electronics',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '660e8400-e29b-41d4-a716-446655440002',
        name: 'Smartphone',
        description: 'Latest smartphone with advanced features',
        price: 699.99,
        stock: 100,
        category: 'Electronics',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '660e8400-e29b-41d4-a716-446655440003',
        name: 'Coffee Mug',
        description: 'Ceramic coffee mug for daily use',
        price: 15.99,
        stock: 200,
        category: 'Home & Kitchen',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  down: async (queryInterface: any) => {
    await queryInterface.bulkDelete('products', {}, {});
  },
};
