import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import Joi from 'joi';
import { HotelService } from '../services/hotelService';
import { authenticateToken } from '../middleware/auth';

const hotelService = new HotelService();

const searchSchema = Joi.object({
  city: Joi.string().required(),
  checkIn: Joi.string().required(),
  checkOut: Joi.string().required(),
  guests: Joi.number().min(1).max(10).required(),
  rooms: Joi.number().min(1).max(5).required(),
  minPrice: Joi.number().optional(),
  maxPrice: Joi.number().optional(),
  starRating: Joi.array().items(Joi.number().min(1).max(5)).optional(),
});

const bookingSchema = Joi.object({
  hotelId: Joi.string().required(),
  roomId: Joi.string().required(),
  ratePlanId: Joi.string().required(),
  checkIn: Joi.string().required(),
  checkOut: Joi.string().required(),
  guests: Joi.number().min(1).max(10).required(),
  guestDetails: Joi.array().items(Joi.object({
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
  })).required(),
  specialRequests: Joi.string().optional(),
});

export async function hotelRoutes(fastify: FastifyInstance) {
  // Search hotels
  fastify.post('/search', {
    schema: {
      body: searchSchema,
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const searchParams = request.body as any;
      const results = await hotelService.searchHotels(searchParams);
      
      return reply.send({
        success: true,
        data: results,
        count: results.length,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to search hotels' 
      });
    }
  });

  // Get hotel details
  fastify.get('/:hotelId', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { hotelId } = request.params as { hotelId: string };
      const hotel = await hotelService.getHotelDetails(hotelId);
      
      if (!hotel) {
        return reply.status(404).send({ 
          success: false,
          error: 'Hotel not found' 
        });
      }

      return reply.send({
        success: true,
        data: hotel,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to get hotel details' 
      });
    }
  });

  // Book hotel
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
          bookingType: 'HOTEL',
          status: 'PENDING',
          totalPrice: 0, // Will be updated after external booking
          currency: 'USD',
          checkIn: new Date(bookingData.checkIn),
          checkOut: new Date(bookingData.checkOut),
          guests: bookingData.guests,
          guestDetails: bookingData.guestDetails,
          specialRequests: bookingData.specialRequests,
          hotelId: bookingData.hotelId,
          roomId: bookingData.roomId,
          ratePlanId: bookingData.ratePlanId,
        },
      });

      // Attempt external booking
      try {
        const externalBooking = await hotelService.bookHotel(bookingData);
        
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
          message: 'Hotel booked successfully',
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
          error: 'Failed to complete hotel booking',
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

  // Get user's hotel bookings
  fastify.get('/bookings/my', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const bookings = await fastify.prisma.booking.findMany({
        where: {
          userId: request.user!.id,
          bookingType: 'HOTEL',
        },
        include: {
          hotel: true,
          room: true,
          ratePlan: true,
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

  // Bookmark hotel
  fastify.post('/:hotelId/bookmark', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { hotelId } = request.params as { hotelId: string };
      
      // Check if hotel exists in our database
      let hotel = await fastify.prisma.hotel.findUnique({
        where: { externalId: hotelId },
      });

      if (!hotel) {
        // Create hotel record if it doesn't exist
        const hotelDetails = await hotelService.getHotelDetails(hotelId);
        if (!hotelDetails) {
          return reply.status(404).send({ 
            success: false,
            error: 'Hotel not found' 
          });
        }

        hotel = await fastify.prisma.hotel.create({
          data: {
            externalId: hotelDetails.id,
            name: hotelDetails.name,
            address: hotelDetails.address,
            city: hotelDetails.city,
            country: hotelDetails.country,
            starRating: hotelDetails.starRating,
            images: hotelDetails.images,
            amenities: hotelDetails.amenities,
          },
        });
      }

      // Create bookmark
      const bookmark = await fastify.prisma.bookmark.create({
        data: {
          userId: request.user!.id,
          itemType: 'HOTEL',
          hotelId: hotel.id,
        },
      });

      return reply.send({
        success: true,
        message: 'Hotel bookmarked successfully',
        data: bookmark,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to bookmark hotel' 
      });
    }
  });

  // Remove hotel bookmark
  fastify.delete('/:hotelId/bookmark', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { hotelId } = request.params as { hotelId: string };
      
      const hotel = await fastify.prisma.hotel.findUnique({
        where: { externalId: hotelId },
      });

      if (!hotel) {
        return reply.status(404).send({ 
          success: false,
          error: 'Hotel not found' 
        });
      }

      await fastify.prisma.bookmark.deleteMany({
        where: {
          userId: request.user!.id,
          itemType: 'HOTEL',
          hotelId: hotel.id,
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
