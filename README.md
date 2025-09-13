# BookingHub - Hotel & Flight Booking Platform

A comprehensive hotel and flight booking platform built with Node.js Fastify backend and Next.js frontend, integrating with B2B suppliers for real-time booking capabilities.

## 🚀 Features

### Core Functionality
- **Hotel Search & Booking**: Search hotels worldwide with real-time availability
- **Flight Search & Booking**: Find and book flights with multiple airlines
- **User Authentication**: Secure registration, login, and profile management
- **Booking Management**: Track bookings, cancellations, and status updates
- **Bookmark System**: Save favorite hotels and flights
- **Admin Dashboard**: Manage users, bookings, and system settings

### Technical Features
- **B2B API Integration**: 
  - Hotel bookings via Emerging Travel Group API (XML-based)
  - Flight bookings via PKFare API (JSON-based)
- **Real-time Search**: Live hotel and flight availability
- **Responsive Design**: Mobile-first approach with modern UI
- **Type Safety**: Full TypeScript implementation
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT-based authentication
- **API Documentation**: Swagger/OpenAPI documentation

## 🏗️ Project Structure

```
bookign/
├── backend/                 # Fastify API server
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── services/        # Business logic & API integrations
│   │   ├── routes/          # API route definitions
│   │   ├── middleware/      # Authentication & validation
│   │   ├── models/         # Data models
│   │   ├── utils/          # Utility functions
│   │   └── config/         # Configuration files
│   ├── prisma/             # Database schema & migrations
│   └── package.json
├── frontend/               # Next.js React application
│   ├── src/
│   │   ├── app/           # Next.js app router pages
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/      # React contexts (Auth, etc.)
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utility libraries
│   │   ├── types/         # TypeScript type definitions
│   │   └── utils/         # Helper functions
│   └── package.json
└── docs/                  # Project documentation
```

## 🛠️ Technology Stack

### Backend
- **Framework**: Fastify (Node.js)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT
- **API Documentation**: Swagger/OpenAPI
- **Validation**: Joi
- **XML Processing**: xml2js
- **HTTP Client**: Axios

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + Custom components
- **Forms**: React Hook Form + Zod validation
- **State Management**: React Context
- **HTTP Client**: Axios
- **Icons**: Lucide React

### External APIs
- **Hotel Bookings**: Emerging Travel Group B2B API
- **Flight Bookings**: PKFare B2B API

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   # Server Configuration
   PORT=3001
   HOST=localhost
   NODE_ENV=development

   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/booking_db"

   # JWT
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRES_IN=7d

   # Hotel API (Emerging Travel Group)
   HOTEL_API_BASE_URL=https://api.emergingtravel.com
   HOTEL_API_KEY=your_emerging_travel_api_key
   HOTEL_API_USERNAME=your_username
   HOTEL_API_PASSWORD=your_password

   # Flight API (PKFare)
   FLIGHT_API_BASE_URL=https://api.pkfare.com
   FLIGHT_API_KEY=your_pkfare_api_key
   FLIGHT_API_SECRET=your_pkfare_secret

   # CORS
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Set up database**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Start the backend server**:
   ```bash
   npm run dev
   ```

   The API will be available at `http://localhost:3001`
   API Documentation: `http://localhost:3001/docs`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Update `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   NEXT_PUBLIC_APP_NAME=BookingHub
   ```

4. **Start the frontend development server**:
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:3000`

## 📋 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Hotels
- `POST /api/hotels/search` - Search hotels
- `GET /api/hotels/:id` - Get hotel details
- `POST /api/hotels/book` - Book hotel
- `GET /api/hotels/bookings/my` - Get user's hotel bookings
- `POST /api/hotels/:id/bookmark` - Bookmark hotel
- `DELETE /api/hotels/:id/bookmark` - Remove hotel bookmark

### Flights
- `POST /api/flights/search` - Search flights
- `GET /api/flights/:id` - Get flight details
- `POST /api/flights/book` - Book flight
- `GET /api/flights/bookings/my` - Get user's flight bookings
- `POST /api/flights/:id/bookmark` - Bookmark flight
- `DELETE /api/flights/:id/bookmark` - Remove flight bookmark

### Bookings
- `GET /api/bookings` - Get all user bookings
- `GET /api/bookings/:id` - Get booking details
- `POST /api/bookings/:id/cancel` - Cancel booking

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/change-password` - Change password
- `GET /api/users/bookmarks` - Get user bookmarks
- `GET /api/users/reviews` - Get user reviews

### Admin
- `GET /api/admin/users` - Get all users
- `GET /api/admin/bookings` - Get all bookings
- `GET /api/admin/stats` - Get system statistics
- `PUT /api/admin/bookings/:id/status` - Update booking status
- `PUT /api/admin/users/:id/role` - Update user role

## 🔧 Development Roadmap

### Phase 1: Core Backend (✅ Completed)
- [x] Project structure setup
- [x] Fastify server configuration
- [x] Database schema with Prisma
- [x] Authentication system
- [x] Hotel API integration (Emerging Travel Group)
- [x] Flight API integration (PKFare)
- [x] Booking management system
- [x] User management
- [x] Admin dashboard API

### Phase 2: Frontend Development (🔄 In Progress)
- [x] Next.js setup with TypeScript
- [x] Authentication pages (Login/Register)
- [x] Hotel search and results pages
- [x] Flight search and results pages
- [ ] Hotel booking flow
- [ ] Flight booking flow
- [ ] User dashboard
- [ ] Admin dashboard
- [ ] Booking management
- [ ] Bookmark system

### Phase 3: Advanced Features (📋 Planned)
- [ ] Payment integration (Stripe/PayPal)
- [ ] Email notifications
- [ ] SMS notifications
- [ ] Review and rating system
- [ ] Advanced search filters
- [ ] Price alerts
- [ ] Travel packages
- [ ] Mobile app (React Native)

### Phase 4: Production & Deployment (📋 Planned)
- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Production deployment
- [ ] Performance optimization
- [ ] Security hardening
- [ ] Monitoring and logging
- [ ] Backup and recovery

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📦 Deployment

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d
```

### Manual Deployment
1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   ```

2. Build the backend:
   ```bash
   cd backend
   npm run build
   ```

3. Set up production environment variables
4. Deploy to your preferred hosting platform

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@bookinghub.com or join our Slack channel.

## 🔗 External API Documentation

- [Emerging Travel Group B2B API](https://docs.emergingtravel.com/docs/b2b-api/)
- [PKFare B2B API](https://apifox.pkfare.com/apidoc/project-345083)

---

**Built with ❤️ using Fastify, Next.js, and TypeScript**
