import type { FastifyInstance } from 'fastify';
import scalar from '@scalar/fastify-api-reference';

export async function scalarPlugin (app: FastifyInstance) {
  await app.register(scalar, {
    routePrefix: '/docs',
    configuration: {
      title: 'API Documentation',
    },
  });
}
