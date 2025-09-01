import { User } from '../../database/models/User';

export function formatUser(u: User) {
  return {
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
    deletedAt: u.deletedAt ?? null,
  };
}

export function formatUserList(list: User[]) {
  return list.map(formatUser);
}
