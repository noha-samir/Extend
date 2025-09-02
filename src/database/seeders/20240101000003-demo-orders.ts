import { QueryInterface } from 'sequelize';

export async function up(queryInterface: QueryInterface): Promise<void> {
  // Create demo orders
  await queryInterface.bulkInsert('order', [
    {
      id: '770e8400-e29b-41d4-a716-446655440001',
      userId: '550e8400-e29b-41d4-a716-446655440002', // John Doe
      orderNumber: 'ORD-2024-001',
      status: 'confirmed',
      totalAmount: 1149.98,
      currency: 'USD',
      shippingAddress: '123 Main St, New York, NY 10001',
      billingAddress: '123 Main St, New York, NY 10001',
      notes: 'Please deliver during business hours',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '770e8400-e29b-41d4-a716-446655440002',
      userId: '550e8400-e29b-41d4-a716-446655440003', // Jane Smith
      orderNumber: 'ORD-2024-002',
      status: 'processing',
      totalAmount: 439.98,
      currency: 'USD',
      shippingAddress: '456 Oak Ave, Los Angeles, CA 90210',
      billingAddress: '456 Oak Ave, Los Angeles, CA 90210',
      notes: 'Gift wrapping requested',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '770e8400-e29b-41d4-a716-446655440003',
      userId: '550e8400-e29b-41d4-a716-446655440004', // Bob Wilson
      orderNumber: 'ORD-2024-003',
      status: 'draft',
      totalAmount: 0.0,
      currency: 'USD',
      shippingAddress: null,
      billingAddress: null,
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  // Create demo order items
  await queryInterface.bulkInsert('order_item', [
    // Order 1: John Doe's order
    {
      id: '880e8400-e29b-41d4-a716-446655440001',
      orderId: '770e8400-e29b-41d4-a716-446655440001',
      productId: '660e8400-e29b-41d4-a716-446655440001', // iPhone 15 Pro
      quantity: 1,
      unitPrice: 999.99,
      totalPrice: 999.99,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '880e8400-e29b-41d4-a716-446655440002',
      orderId: '770e8400-e29b-41d4-a716-446655440001',
      productId: '660e8400-e29b-41d4-a716-446655440003', // Nike Air Max 270
      quantity: 1,
      unitPrice: 150.0,
      totalPrice: 150.0,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    // Order 2: Jane Smith's order
    {
      id: '880e8400-e29b-41d4-a716-446655440003',
      orderId: '770e8400-e29b-41d4-a716-446655440002',
      productId: '660e8400-e29b-41d4-a716-446655440005', // Levi's 501 Jeans
      quantity: 2,
      unitPrice: 89.99,
      totalPrice: 179.98,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: '880e8400-e29b-41d4-a716-446655440004',
      orderId: '770e8400-e29b-41d4-a716-446655440002',
      productId: '660e8400-e29b-41d4-a716-446655440006', // Sony Headphones
      quantity: 1,
      unitPrice: 349.99,
      totalPrice: 349.99,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.bulkDelete('order_item', {});
  await queryInterface.bulkDelete('order', {});
}
