import type { UserRepository } from '../domain/user.repository.js';

export class GetUserUseCase {
  constructor (private readonly userRepo: UserRepository) {}

  async execute (id: string) {
    return this.userRepo.findById(id);
  }
}
