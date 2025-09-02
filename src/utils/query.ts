import { FindOptions, Op } from 'sequelize';

export function buildListOptions(
  q: Record<string, unknown>,
  allowedFilters: string[]
) {
  const where: Record<string, unknown> = {};
  for (const key of allowedFilters) {
    if (q[key] !== undefined) where[key] = q[key];
  }

  // simple text search (only when 'name' is an allowed filter)
  if (q.q && allowedFilters.includes('name')) {
    where['name'] = { [Op.like]: `%${String(q.q)}%` } as any;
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
