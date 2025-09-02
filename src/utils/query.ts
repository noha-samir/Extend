import { FindOptions, Op } from 'sequelize';

export function buildListOptions(
  q: Record<string, unknown>,
  allowedFilters: string[]
) {
  const where: Record<string, unknown> = {};
  for (const key of allowedFilters) {
    if (q[key] !== undefined) where[key] = q[key];
  }

  // simple text search example
  if (q.q) {
    where['name'] = { [Op.iLike]: `%${String(q.q)}%` } as any; // adjust per model/db
  }

  const order = (String((q as any).sort || '') || 'createdAt:desc')
    .split(',')
    .filter(Boolean)
    .map(pair => {
      const [field, dir] = pair.split(':');
      return [field, (dir || 'asc').toUpperCase()];
    });

  const options: FindOptions = { where, order: order as any };
  return options;
}
