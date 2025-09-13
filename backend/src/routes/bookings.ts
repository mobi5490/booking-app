import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { authenticateToken } from '../middleware/auth';

export async function bookingRoutes(fastify: FastifyInstance) {
  // Get all user bookings
  fastify.get('/', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const bookings = await fastify.prisma.booking.findMany({
        where: { userId: request.user!.id },
        include: {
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

  // Get booking by ID
  fastify.get('/:bookingId', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { bookingId } = request.params as { bookingId: string };
      
      const booking = await fastify.prisma.booking.findFirst({
        where: {
          id: bookingId,
          userId: request.user!.id,
        },
        include: {
          hotel: true,
          room: true,
          ratePlan: true,
          flight: true,
          payments: true,
        },
      });

      if (!booking) {
        return reply.status(404).send({ 
          success: false,
          error: 'Booking not found' 
        });
      }

      return reply.send({
        success: true,
        data: booking,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to get booking' 
      });
    }
  });

  // Cancel booking
  fastify.post('/:bookingId/cancel', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { bookingId } = request.params as { bookingId: string };
      
      const booking = await fastify.prisma.booking.findFirst({
        where: {
          id: bookingId,
          userId: request.user!.id,
        },
      });

      if (!booking) {
        return reply.status(404).send({ 
          success: false,
          error: 'Booking not found' 
        });
      }

      if (booking.status === 'CANCELLED') {
        return reply.status(400).send({ 
          success: false,
          error: 'Booking is already cancelled' 
        });
      }

      // Update booking status
      await fastify.prisma.booking.update({
        where: { id: bookingId },
        data: { status: 'CANCELLED' },
      });

      return reply.send({
        success: true,
        message: 'Booking cancelled successfully',
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to cancel booking' 
      });
    }
  });
}
