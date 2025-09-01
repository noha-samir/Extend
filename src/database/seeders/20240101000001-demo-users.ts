import bcrypt from 'bcryptjs';

export default {
  up: async (queryInterface: any) => {
    const hashedPassword = await bcrypt.hash('admin123', 12);

    await queryInterface.bulkInsert('users', [
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        email: 'admin@example.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440002',
        email: 'client@example.com',
        password: hashedPassword,
        firstName: 'Client',
        lastName: 'User',
        role: 'client',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  down: async (queryInterface: any) => {
    await queryInterface.bulkDelete('users', {}, {});
  },
};
