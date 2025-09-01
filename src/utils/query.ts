import { FindOptions, Op } from 'sequelize';

export function buildListOptions(q: any, allowedFilters: string[]) {
  const where: Record<string, any> = {};
  for (const key of allowedFilters) {
    if (q[key] !== undefined) where[key] = q[key];
  }

  // simple text search example
  if (q.q) {
    where['name'] = { [Op.iLike]: `%${q.q}%` }; // adjust per model/db
  }

  const order = (String(q.sort || '') || 'createdAt:desc')
    .split(',')
    .filter(Boolean)
    .map(pair => {
      const [field, dir] = pair.split(':');
      return [field, (dir || 'asc').toUpperCase()];
    });

  const options: FindOptions = { where, order: order as any };
  return options;
}
