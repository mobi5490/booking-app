import dotenv from 'dotenv';

dotenv.config();

export const config = {
  PORT: parseInt(process.env.PORT || '3001'),
  HOST: process.env.HOST || 'localhost',
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // Database
  DATABASE_URL: process.env.DATABASE_URL || '',
  
  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  
  // Hotel API (Emerging Travel Group)
  HOTEL_API_BASE_URL: process.env.HOTEL_API_BASE_URL || 'https://api.emergingtravel.com',
  HOTEL_API_KEY: process.env.HOTEL_API_KEY || '',
  HOTEL_API_USERNAME: process.env.HOTEL_API_USERNAME || '',
  HOTEL_API_PASSWORD: process.env.HOTEL_API_PASSWORD || '',
  
  // Flight API (PKFare)
  FLIGHT_API_BASE_URL: process.env.FLIGHT_API_BASE_URL || 'https://api.pkfare.com',
  FLIGHT_API_KEY: process.env.FLIGHT_API_KEY || '',
  FLIGHT_API_SECRET: process.env.FLIGHT_API_SECRET || '',
  
  // CORS
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  
  // Upload
  UPLOAD_MAX_FILE_SIZE: parseInt(process.env.UPLOAD_MAX_FILE_SIZE || '5242880'),
  UPLOAD_DESTINATION: process.env.UPLOAD_DESTINATION || 'uploads/',
};
