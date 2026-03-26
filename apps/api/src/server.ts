import { buildApp } from './app.js';

async function start () {
  const app = await buildApp();

  try {
    await app.listen({ port: 3000, host: '0.0.0.0' });

    const gracefulShutdown = async () => {
      await app.close();
      process.exit(0);
    };

    process.once('SIGINT', gracefulShutdown);
    process.once('SIGTERM', gracefulShutdown);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
