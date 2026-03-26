import Fastify from 'fastify';
import swagger from '@fastify/swagger';
import { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { userRoutes } from '@monorepo/modules-users';
import { authRoutes } from '@monorepo/modules-auth';
import { billingRoutes } from '@monorepo/modules-billing';
import { jobsPlugin } from './plugins/jobs.js';
import { scalarPlugin } from './plugins/scalar.js';

export async function buildApp () {
  const app = Fastify({
    logger: true,
  }).withTypeProvider<TypeBoxTypeProvider>();

  await app.register(swagger, {
    openapi: {
      openapi: '3.1.0',
      info: {
        title: 'Monorepo API',
        version: '1.0.0',
      },
    },
  });

  await app.register(jobsPlugin);
  await app.register(userRoutes);
  await app.register(authRoutes);
  await app.register(billingRoutes);
  await app.register(scalarPlugin);

  app.get('/health', async () => ({ status: 'ok' }));

  return app;
}
