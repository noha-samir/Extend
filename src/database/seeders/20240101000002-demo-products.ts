import { QueryInterface } from 'sequelize';

export async function up(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.bulkInsert('product', [
    {
      id: '660e8400-e29b-41d4-a716-446655440001',
      name: 'iPhone 15 Pro',
      description: 'Latest iPhone with advanced camera system and A17 Pro chip',
      price: 999.99,
      stock: 50,
      imageUrl: 'https://example.com/iphone15pro.jpg',
      category: 'Electronics',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '660e8400-e29b-41d4-a716-446655440002',
      name: 'MacBook Air M2',
      description: 'Lightweight laptop with M2 chip, perfect for productivity',
      price: 1199.99,
      stock: 30,
      imageUrl: 'https://example.com/macbook-air-m2.jpg',
      category: 'Electronics',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '660e8400-e29b-41d4-a716-446655440003',
      name: 'Nike Air Max 270',
      description: 'Comfortable running shoes with Air Max technology',
      price: 150.0,
      stock: 100,
      imageUrl: 'https://example.com/nike-airmax-270.jpg',
      category: 'Footwear',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '660e8400-e29b-41d4-a716-446655440004',
      name: 'Samsung 4K Smart TV',
      description: '55-inch 4K Ultra HD Smart TV with HDR',
      price: 699.99,
      stock: 25,
      imageUrl: 'https://example.com/samsung-4k-tv.jpg',
      category: 'Electronics',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '660e8400-e29b-41d4-a716-446655440005',
      name: "Levi's 501 Jeans",
      description: 'Classic straight leg jeans in dark blue denim',
      price: 89.99,
      stock: 200,
      imageUrl: 'https://example.com/levis-501.jpg',
      category: 'Clothing',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '660e8400-e29b-41d4-a716-446655440006',
      name: 'Sony WH-1000XM4 Headphones',
      description: 'Premium noise-cancelling wireless headphones',
      price: 349.99,
      stock: 75,
      imageUrl: 'https://example.com/sony-wh1000xm4.jpg',
      category: 'Electronics',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.bulkDelete('product', {});
}
