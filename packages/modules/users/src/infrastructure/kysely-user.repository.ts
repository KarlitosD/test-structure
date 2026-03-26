import type { UserRepository } from '../domain/user.repository.js';
import type { User } from '../domain/user.entity.js';

export class KyselyUserRepository implements UserRepository {
  async findById (_id: string): Promise<User | null> {
    return null;
  }

  async findByEmail (_email: string): Promise<User | null> {
    return null;
  }

  async findAll (): Promise<User[]> {
    return [];
  }

  async create (_user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    throw new Error('Not implemented');
  }

  async update (_id: string, _data: Partial<User>): Promise<User> {
    throw new Error('Not implemented');
  }

  async delete (_id: string): Promise<void> {
    throw new Error('Not implemented');
  }
}
