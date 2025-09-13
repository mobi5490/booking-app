import { FastifyInstance } from 'fastify';
import { authRoutes } from '../routes/auth';
import { hotelRoutes } from '../routes/hotels';
import { flightRoutes } from '../routes/flights';
import { bookingRoutes } from '../routes/bookings';
import { userRoutes } from '../routes/users';
import { adminRoutes } from '../routes/admin';

export async function registerRoutes(fastify: FastifyInstance) {
  // Health check
  fastify.get('/health', async (request, reply) => {
    return { status: 'OK', timestamp: new Date().toISOString() };
  });

  // API routes
  await fastify.register(authRoutes, { prefix: '/api/auth' });
  await fastify.register(hotelRoutes, { prefix: '/api/hotels' });
  await fastify.register(flightRoutes, { prefix: '/api/flights' });
  await fastify.register(bookingRoutes, { prefix: '/api/bookings' });
  await fastify.register(userRoutes, { prefix: '/api/users' });
  await fastify.register(adminRoutes, { prefix: '/api/admin' });
}
