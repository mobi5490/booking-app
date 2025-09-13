import Fastify from 'fastify';
import { config } from './config/config';
import { registerPlugins } from './config/plugins';
import { registerRoutes } from './config/routes';

const fastify = Fastify({
  logger: {
    level: config.NODE_ENV === 'production' ? 'info' : 'debug',
  },
});

async function start() {
  try {
    // Register plugins
    await registerPlugins(fastify);
    
    // Register routes
    await registerRoutes(fastify);
    
    // Start server
    await fastify.listen({
      port: config.PORT,
      host: config.HOST,
    });
    
    console.log(`🚀 Server running on http://${config.HOST}:${config.PORT}`);
    console.log(`📚 API Documentation: http://${config.HOST}:${config.PORT}/docs`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();
