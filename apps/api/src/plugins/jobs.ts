import type { FastifyInstance } from 'fastify';

export async function jobsPlugin (app: FastifyInstance) {
  app.addHook('onReady', async () => {
    app.log.info('Jobs plugin ready');
  });
}
