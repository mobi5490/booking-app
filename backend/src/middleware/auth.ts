import { FastifyRequest, FastifyReply } from 'fastify';
import jwt from 'jsonwebtoken';
import { config } from '../config/config';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
}

export async function authenticateToken(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const authHeader = request.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return reply.status(401).send({ error: 'Access token required' });
    }

    const decoded = jwt.verify(token, config.JWT_SECRET) as AuthenticatedUser;
    request.user = decoded;
  } catch (error) {
    return reply.status(403).send({ error: 'Invalid or expired token' });
  }
}

export async function requireAdmin(
  request: FastifyRequest,
  reply: FastifyReply
) {
  if (request.user?.role !== 'ADMIN' && request.user?.role !== 'SUPER_ADMIN') {
    return reply.status(403).send({ error: 'Admin access required' });
  }
}

// Extend FastifyRequest type
declare module 'fastify' {
  interface FastifyRequest {
    user?: AuthenticatedUser;
  }
}
