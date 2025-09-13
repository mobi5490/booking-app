import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import Joi from 'joi';
import { authenticateToken } from '../middleware/auth';

const updateProfileSchema = Joi.object({
  firstName: Joi.string().optional(),
  lastName: Joi.string().optional(),
  phone: Joi.string().optional(),
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
});

export async function userRoutes(fastify: FastifyInstance) {
  // Get user profile
  fastify.get('/profile', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const user = await fastify.prisma.user.findUnique({
        where: { id: request.user!.id },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          avatar: true,
          role: true,
          createdAt: true,
        },
      });

      return reply.send({
        success: true,
        data: user,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to get profile' 
      });
    }
  });

  // Update user profile
  fastify.put('/profile', {
    preHandler: [authenticateToken],
    schema: {
      body: updateProfileSchema,
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const updateData = request.body as any;
      
      const user = await fastify.prisma.user.update({
        where: { id: request.user!.id },
        data: updateData,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          avatar: true,
          role: true,
          updatedAt: true,
        },
      });

      return reply.send({
        success: true,
        message: 'Profile updated successfully',
        data: user,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to update profile' 
      });
    }
  });

  // Change password
  fastify.post('/change-password', {
    preHandler: [authenticateToken],
    schema: {
      body: changePasswordSchema,
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { currentPassword, newPassword } = request.body as any;
      
      const user = await fastify.prisma.user.findUnique({
        where: { id: request.user!.id },
      });

      if (!user) {
        return reply.status(404).send({ 
          success: false,
          error: 'User not found' 
        });
      }

      // Verify current password
      const bcrypt = require('bcryptjs');
      const isValidPassword = await bcrypt.compare(currentPassword, user.password);
      if (!isValidPassword) {
        return reply.status(400).send({ 
          success: false,
          error: 'Current password is incorrect' 
        });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password
      await fastify.prisma.user.update({
        where: { id: request.user!.id },
        data: { password: hashedPassword },
      });

      return reply.send({
        success: true,
        message: 'Password changed successfully',
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to change password' 
      });
    }
  });

  // Get user bookmarks
  fastify.get('/bookmarks', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const bookmarks = await fastify.prisma.bookmark.findMany({
        where: { userId: request.user!.id },
        include: {
          hotel: true,
          flight: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return reply.send({
        success: true,
        data: bookmarks,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to get bookmarks' 
      });
    }
  });

  // Get user reviews
  fastify.get('/reviews', {
    preHandler: [authenticateToken],
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const reviews = await fastify.prisma.review.findMany({
        where: { userId: request.user!.id },
        include: {
          hotel: true,
          flight: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return reply.send({
        success: true,
        data: reviews,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ 
        success: false,
        error: 'Failed to get reviews' 
      });
    }
  });
}
