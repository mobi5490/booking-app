import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import Joi from 'joi';
import { FlightService } from '../services/flightService';
import { authenticateToken } from '../middleware/auth';

const flightService = new FlightService();

const searchSchema = Joi.object({
  origin: Joi.string().required(),
  destination: Joi.string().required(),
  departureDate: Joi.string().required(),
  returnDate: Joi.string().optional(),
  passengers: Joi.number().min(1).max(9).required(),
  cabinClass: Joi.string().valid('economy', 'business', 'first').required(),
});

const bookingSchema = Joi.object({
  flightId: Joi.string().required(),
  passengers: Joi.array().items(Joi.object({
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    dateOfBirth: Joi.string().required(),
    gender: Joi.string().valid('male', 'female').required(),
    passportNumber: Joi.string().optional(),
    passportExpiry: Joi.string().optional(),
    nationality: Joi.string().optional(),
  })).required(),
  contactInfo: Joi.object({
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
    address: Joi.string().required(),
  }).required(),
});

export async function flightRoutes(fastify: FastifyInstance) {
  // Search flights
  fastify.post('/search', {
    schema: {
      body: searchSchema,
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const searchParams = request.body as any;
      const results = await flightService.searchFlights(searchParams);
      
      return reply.send({
        success: true,
        data: results,
        count: results.length,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to search flights' 
      });
    }
  });

  // Get flight details
  fastify.get('/:flightId', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { flightId } = request.params as { flightId: string };
      const flight = await flightService.getFlightDetails(flightId);
      
      if (!flight) {
        return reply.status(404).send({ 
          success: false,
          error: 'Flight not found' 
        });
      }

      return reply.send({
        success: true,
        data: flight,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to get flight details' 
      });
    }
  });

  // Book flight
  fastify.post('/book', {
    preHandler: [authenticateToken],
    schema: {
      body: bookingSchema,
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const bookingData = request.body as any;
      
      // Create booking in database
      const booking = await fastify.prisma.booking.create({
        data: {
          userId: request.user!.id,
          bookingType: 'FLIGHT',
          status: 'PENDING',
          totalPrice: 0, // Will be updated after external booking
          currency: 'USD',
          passengerCount: bookingData.passengers.length,
          passengerDetails: bookingData.passengers,
          flightId: bookingData.flightId,
        },
      });

      // Attempt external booking
      try {
        const externalBooking = await flightService.bookFlight(bookingData);
        
        // Update booking with external reference
        await fastify.prisma.booking.update({
          where: { id: booking.id },
          data: {
            status: 'CONFIRMED',
            externalBookingId: externalBooking.bookingId,
            supplierReference: externalBooking.reference,
            totalPrice: externalBooking.totalPrice,
            currency: externalBooking.currency,
          },
        });

        return reply.send({
          success: true,
          message: 'Flight booked successfully',
          data: {
            bookingId: booking.id,
            externalBookingId: externalBooking.bookingId,
            status: 'CONFIRMED',
          },
        });
      } catch (externalError) {
        // Update booking status to failed
        await fastify.prisma.booking.update({
          where: { id: booking.id },
          data: { status: 'CANCELLED' },
        });

        return reply.status(400).send({
          success: false,
          error: 'Failed to complete flight booking',
          bookingId: booking.id,
        });
      }
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Internal server error' 
      });
    }
  });

  // Get user's flight bookings
  fastify.get('/bookings/my', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const bookings = await fastify.prisma.booking.findMany({
        where: {
          userId: request.user!.id,
          bookingType: 'FLIGHT',
        },
        include: {
          flight: true,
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

  // Bookmark flight
  fastify.post('/:flightId/bookmark', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { flightId } = request.params as { flightId: string };
      
      // Check if flight exists in our database
      let flight = await fastify.prisma.flight.findUnique({
        where: { externalId: flightId },
      });

      if (!flight) {
        // Create flight record if it doesn't exist
        const flightDetails = await flightService.getFlightDetails(flightId);
        if (!flightDetails) {
          return reply.status(404).send({ 
            success: false,
            error: 'Flight not found' 
          });
        }

        flight = await fastify.prisma.flight.create({
          data: {
            externalId: flightDetails.id,
            airline: flightDetails.airline,
            flightNumber: flightDetails.flightNumber,
            departureAirport: flightDetails.departureAirport,
            arrivalAirport: flightDetails.arrivalAirport,
            departureTime: new Date(flightDetails.departureTime),
            arrivalTime: new Date(flightDetails.arrivalTime),
            duration: flightDetails.duration,
            aircraft: flightDetails.aircraft,
            fareClass: flightDetails.fareClass,
            price: flightDetails.price,
            currency: flightDetails.currency,
            availableSeats: flightDetails.availableSeats,
            baggage: flightDetails.baggage,
          },
        });
      }

      // Create bookmark
      const bookmark = await fastify.prisma.bookmark.create({
        data: {
          userId: request.user!.id,
          itemType: 'FLIGHT',
          flightId: flight.id,
        },
      });

      return reply.send({
        success: true,
        message: 'Flight bookmarked successfully',
        data: bookmark,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to bookmark flight' 
      });
    }
  });

  // Remove flight bookmark
  fastify.delete('/:flightId/bookmark', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { flightId } = request.params as { flightId: string };
      
      const flight = await fastify.prisma.flight.findUnique({
        where: { externalId: flightId },
      });

      if (!flight) {
        return reply.status(404).send({ 
          success: false,
          error: 'Flight not found' 
        });
      }

      await fastify.prisma.bookmark.deleteMany({
        where: {
          userId: request.user!.id,
          itemType: 'FLIGHT',
          flightId: flight.id,
        },
      });

      return reply.send({
        success: true,
        message: 'Bookmark removed successfully',
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to remove bookmark' 
      });
    }
  });
}
