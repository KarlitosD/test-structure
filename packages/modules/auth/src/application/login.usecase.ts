import type { AuthCredentials, AuthToken } from '../domain/auth.entity.js';

export class LoginUseCase {
  async execute (_credentials: AuthCredentials): Promise<AuthToken> {
    throw new Error('Not implemented');
  }
}
