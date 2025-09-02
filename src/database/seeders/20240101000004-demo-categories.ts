import { QueryInterface } from 'sequelize';

export async function up(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.bulkInsert('category', [
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'Electronics',
      description: 'Electronic devices and accessories',
      slug: 'electronics',
      icon: '🔌',
      isActive: true,
      sortOrder: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      name: 'Clothing',
      description: 'Fashion and apparel',
      slug: 'clothing',
      icon: '👕',
      isActive: true,
      sortOrder: 2,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440003',
      name: 'Books',
      description: 'Books and publications',
      slug: 'books',
      icon: '📚',
      isActive: true,
      sortOrder: 3,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440004',
      name: 'Home & Garden',
      description: 'Home improvement and gardening',
      slug: 'home-garden',
      icon: '🏠',
      isActive: true,
      sortOrder: 4,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440005',
      name: 'Sports',
      description: 'Sports equipment and accessories',
      slug: 'sports',
      icon: '⚽',
      isActive: true,
      sortOrder: 5,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.bulkDelete('category', {});
}
