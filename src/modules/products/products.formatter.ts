import { Product } from '../../database/models/Product';

export function formatProduct(p: Product) {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    stock: p.stock,
    imageUrl: p.imageUrl,
    category: p.category,
    isActive: p.isActive,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    deletedAt: p.deletedAt ?? null,
  };
}

export function formatProductList(list: Product[]) {
  return list.map(formatProduct);
}
