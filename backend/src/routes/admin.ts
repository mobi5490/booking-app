import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { authenticateToken, requireAdmin } from '../middleware/auth';

export async function adminRoutes(fastify: FastifyInstance) {
  // Apply admin middleware to all routes
  fastify.addHook('preHandler', authenticateToken);
  fastify.addHook('preHandler', requireAdmin);

  // Get all users
  fastify.get('/users', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const users = await fastify.prisma.user.findMany({
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return reply.send({
        success: true,
        data: users,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to get users' 
      });
    }
  });

  // Get all bookings
  fastify.get('/bookings', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const bookings = await fastify.prisma.booking.findMany({
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          hotel: true,
          room: true,
          ratePlan: true,
          flight: true,
          payments: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return reply.send({
        success: true,
        data: bookings,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to get bookings' 
      });
    }
  });

  // Get booking statistics
  fastify.get('/stats', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const totalUsers = await fastify.prisma.user.count();
      const totalBookings = await fastify.prisma.booking.count();
      const totalHotels = await fastify.prisma.hotel.count();
      const totalFlights = await fastify.prisma.flight.count();

      const bookingsByType = await fastify.prisma.booking.groupBy({
        by: ['bookingType'],
        _count: {
          bookingType: true,
        },
      });

      const bookingsByStatus = await fastify.prisma.booking.groupBy({
        by: ['status'],
        _count: {
          status: true,
        },
      });

      const recentBookings = await fastify.prisma.booking.findMany({
        take: 10,
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return reply.send({
        success: true,
        data: {
          totalUsers,
          totalBookings,
          totalHotels,
          totalFlights,
          bookingsByType,
          bookingsByStatus,
          recentBookings,
        },
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to get statistics' 
      });
    }
  });

  // Update booking status
  fastify.put('/bookings/:bookingId/status', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { bookingId } = request.params as { bookingId: string };
      const { status } = request.body as { status: string };

      const booking = await fastify.prisma.booking.update({
        where: { id: bookingId },
        data: { status: status as any },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return reply.send({
        success: true,
        message: 'Booking status updated successfully',
        data: booking,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to update booking status' 
      });
    }
  });

  // Update user role
  fastify.put('/users/:userId/role', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { userId } = request.params as { userId: string };
      const { role } = request.body as { role: string };

      const user = await fastify.prisma.user.update({
        where: { id: userId },
        data: { role: role as any },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        },
      });

      return reply.send({
        success: true,
        message: 'User role updated successfully',
        data: user,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to update user role' 
      });
    }
  });
}
