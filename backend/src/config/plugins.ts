import { FastifyInstance } from 'fastify';
import { config } from './config';
import { PrismaClient } from '@prisma/client';

// Initialize Prisma client
export const prisma = new PrismaClient();

export async function registerPlugins(fastify: FastifyInstance) {
  // CORS
  await fastify.register(require('@fastify/cors'), {
    origin: config.CORS_ORIGIN,
    credentials: true,
  });

  // JWT
  await fastify.register(require('@fastify/jwt'), {
    secret: config.JWT_SECRET,
  });

  // Multipart (file uploads)
  await fastify.register(require('@fastify/multipart'), {
    limits: {
      fileSize: config.UPLOAD_MAX_FILE_SIZE,
    },
  });

  // Swagger documentation
  await fastify.register(require('@fastify/swagger'), {
    swagger: {
      info: {
        title: 'Booking API',
        description: 'Hotel and Flight booking API',
        version: '1.0.0',
      },
      host: `${config.HOST}:${config.PORT}`,
      schemes: ['http'],
      consumes: ['application/json'],
      produces: ['application/json'],
      securityDefinitions: {
        bearerAuth: {
          type: 'apiKey',
          name: 'Authorization',
          in: 'header',
        },
      },
    },
  });

  await fastify.register(require('@fastify/swagger-ui'), {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'full',
      deepLinking: false,
    },
    uiHooks: {
      onRequest: function (request, reply, next) {
        next();
      },
      preHandler: function (request, reply, next) {
        next();
      },
    },
    staticCSP: true,
    transformStaticCSP: (header) => header,
    transformSpecification: (swaggerObject, request, reply) => {
      return swaggerObject;
    },
    transformSpecificationClone: true,
  });

  // Decorate fastify with prisma
  fastify.decorate('prisma', prisma);
}

// Extend FastifyInstance type
declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}
