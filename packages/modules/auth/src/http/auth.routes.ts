import type { FastifyInstance } from 'fastify';
import { Type } from '@sinclair/typebox';

const LoginBody = Type.Object({
  email: Type.String({ format: 'email' }),
  password: Type.String({ minLength: 8 }),
});

const TokenResponse = Type.Object({
  accessToken: Type.String(),
  refreshToken: Type.String(),
  expiresAt: Type.String({ format: 'date-time' }),
});

export async function authRoutes (app: FastifyInstance) {
  app.post(
    '/auth/login',
    {
      schema: {
        body: LoginBody,
        response: { 200: TokenResponse },
        tags: ['auth'],
      },
    },
    async () => {
      return { accessToken: '', refreshToken: '', expiresAt: new Date().toISOString() };
    }
  );
}
