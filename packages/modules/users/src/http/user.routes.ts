import type { FastifyInstance } from 'fastify';
import { Type } from '@sinclair/typebox';
import type { Static } from '@sinclair/typebox';

const UserResponse = Type.Object({
  id: Type.String(),
  email: Type.String(),
  name: Type.String(),
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' }),
});

const CreateUserBody = Type.Object({
  email: Type.String({ format: 'email' }),
  name: Type.String(),
});

const UserParams = Type.Object({ id: Type.String() });
type UserParamsType = Static<typeof UserParams>;

export async function userRoutes (app: FastifyInstance) {
  app.get(
    '/users',
    {
      schema: {
        response: { 200: Type.Array(UserResponse) },
        tags: ['users'],
      },
    },
    async () => {
      return [];
    }
  );

  app.get(
    '/users/:id',
    {
      schema: {
        params: UserParams,
        response: { 200: UserResponse },
        tags: ['users'],
      },
    },
    async (request) => {
      const { id } = request.params as UserParamsType;
      return { id, email: '', name: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    }
  );

  app.post(
    '/users',
    {
      schema: {
        body: CreateUserBody,
        response: { 201: UserResponse },
        tags: ['users'],
      },
    },
    async (_request, reply) => {
      reply.code(201);
      return { id: '', email: '', name: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    }
  );
}
