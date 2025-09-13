# Deployment Guide

This guide covers different deployment options for the BookingHub platform.

## 🚀 Quick Start with Docker

### Prerequisites
- Docker and Docker Compose installed
- Git

### Steps

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd bookign
   ```

2. **Configure environment variables**:
   ```bash
   # Copy and edit environment files
   cp backend/.env.example backend/.env
   cp frontend/.env.local.example frontend/.env.local
   
   # Update the values in both files
   ```

3. **Start the application**:
   ```bash
   docker-compose up -d
   ```

4. **Initialize the database**:
   ```bash
   docker-compose exec backend npx prisma db push
   ```

5. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - API Documentation: http://localhost:3001/docs

## 🏗️ Manual Deployment

### Backend Deployment

1. **Set up the server**:
   ```bash
   # Install Node.js 18+
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Install PostgreSQL
   sudo apt-get install postgresql postgresql-contrib
   ```

2. **Deploy the backend**:
   ```bash
   cd backend
   npm install
   npm run build
   
   # Set up environment variables
   cp .env.example .env
   # Edit .env with production values
   
   # Set up database
   npx prisma generate
   npx prisma db push
   
   # Start the application
   npm start
   ```

3. **Set up PM2 for process management**:
   ```bash
   npm install -g pm2
   pm2 start dist/server.js --name "booking-backend"
   pm2 save
   pm2 startup
   ```

### Frontend Deployment

1. **Deploy the frontend**:
   ```bash
   cd frontend
   npm install
   npm run build
   
   # Set up environment variables
   cp .env.local.example .env.local
   # Edit .env.local with production values
   
   # Start the application
   npm start
   ```

2. **Set up PM2 for process management**:
   ```bash
   pm2 start npm --name "booking-frontend" -- start
   pm2 save
   ```

## ☁️ Cloud Deployment

### AWS Deployment

1. **Set up EC2 instance**:
   ```bash
   # Launch Ubuntu 22.04 LTS instance
   # Install Docker
   sudo apt-get update
   sudo apt-get install docker.io docker-compose
   sudo usermod -aG docker $USER
   ```

2. **Deploy with Docker**:
   ```bash
   # Clone repository
   git clone <repository-url>
   cd bookign
   
   # Configure environment
   # Edit docker-compose.yml with production settings
   
   # Start services
   docker-compose up -d
   ```

3. **Set up RDS PostgreSQL**:
   - Create RDS PostgreSQL instance
   - Update DATABASE_URL in docker-compose.yml
   - Restart services

### DigitalOcean Deployment

1. **Create Droplet**:
   - Choose Ubuntu 22.04 LTS
   - Select appropriate size (2GB RAM minimum)

2. **Set up the server**:
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Docker
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   sudo usermod -aG docker $USER
   
   # Install Docker Compose
   sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   sudo chmod +x /usr/local/bin/docker-compose
   ```

3. **Deploy application**:
   ```bash
   git clone <repository-url>
   cd bookign
   docker-compose up -d
   ```

### Heroku Deployment

1. **Backend deployment**:
   ```bash
   cd backend
   
   # Create Heroku app
   heroku create booking-backend-api
   
   # Add PostgreSQL addon
   heroku addons:create heroku-postgresql:hobby-dev
   
   # Set environment variables
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=your_jwt_secret
   # ... set other environment variables
   
   # Deploy
   git add .
   git commit -m "Deploy backend"
   git push heroku main
   
   # Run database migrations
   heroku run npx prisma db push
   ```

2. **Frontend deployment**:
   ```bash
   cd frontend
   
   # Create Heroku app
   heroku create booking-frontend
   
   # Set environment variables
   heroku config:set NEXT_PUBLIC_API_URL=https://booking-backend-api.herokuapp.com/api
   
   # Deploy
   git add .
   git commit -m "Deploy frontend"
   git push heroku main
   ```

## 🔧 Production Configuration

### Environment Variables

**Backend (.env)**:
```env
NODE_ENV=production
PORT=3001
HOST=0.0.0.0
DATABASE_URL=postgresql://user:password@host:5432/database
JWT_SECRET=your_super_secure_jwt_secret
JWT_EXPIRES_IN=7d
HOTEL_API_BASE_URL=https://api.emergingtravel.com
HOTEL_API_KEY=your_api_key
HOTEL_API_USERNAME=your_username
HOTEL_API_PASSWORD=your_password
FLIGHT_API_BASE_URL=https://api.pkfare.com
FLIGHT_API_KEY=your_api_key
FLIGHT_API_SECRET=your_secret
CORS_ORIGIN=https://yourdomain.com
```

**Frontend (.env.local)**:
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_APP_NAME=BookingHub
```

### SSL Configuration

1. **Obtain SSL certificate** (Let's Encrypt):
   ```bash
   sudo apt install certbot
   sudo certbot certonly --standalone -d yourdomain.com
   ```

2. **Configure Nginx**:
   ```nginx
   server {
       listen 443 ssl;
       server_name yourdomain.com;
       
       ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
       
       location /api {
           proxy_pass http://localhost:3001;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

### Database Backup

1. **Set up automated backups**:
   ```bash
   # Create backup script
   cat > backup.sh << 'EOF'
   #!/bin/bash
   pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql
   EOF
   
   chmod +x backup.sh
   
   # Add to crontab
   crontab -e
   # Add: 0 2 * * * /path/to/backup.sh
   ```

### Monitoring

1. **Set up monitoring with PM2**:
   ```bash
   pm2 install pm2-logrotate
   pm2 monit
   ```

2. **Set up log monitoring**:
   ```bash
   # Install logrotate
   sudo apt install logrotate
   
   # Configure log rotation
   sudo nano /etc/logrotate.d/booking-app
   ```

## 🔒 Security Considerations

1. **Firewall configuration**:
   ```bash
   sudo ufw enable
   sudo ufw allow 22
   sudo ufw allow 80
   sudo ufw allow 443
   ```

2. **Regular updates**:
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```

3. **Database security**:
   - Use strong passwords
   - Enable SSL connections
   - Regular backups
   - Access restrictions

## 📊 Performance Optimization

1. **Enable compression**:
   ```bash
   # In Nginx configuration
   gzip on;
   gzip_types text/plain text/css application/json application/javascript;
   ```

2. **Set up CDN**:
   - Use CloudFlare or AWS CloudFront
   - Cache static assets

3. **Database optimization**:
   - Add indexes for frequently queried fields
   - Regular VACUUM and ANALYZE

## 🚨 Troubleshooting

### Common Issues

1. **Database connection issues**:
   ```bash
   # Check database status
   sudo systemctl status postgresql
   
   # Check connection
   psql -h localhost -U username -d database_name
   ```

2. **Port conflicts**:
   ```bash
   # Check port usage
   sudo netstat -tulpn | grep :3001
   
   # Kill process if needed
   sudo kill -9 <PID>
   ```

3. **Memory issues**:
   ```bash
   # Check memory usage
   free -h
   
   # Increase swap if needed
   sudo fallocate -l 2G /swapfile
   sudo chmod 600 /swapfile
   sudo mkswap /swapfile
   sudo swapon /swapfile
   ```

### Logs

1. **Backend logs**:
   ```bash
   docker-compose logs backend
   ```

2. **Frontend logs**:
   ```bash
   docker-compose logs frontend
   ```

3. **Database logs**:
   ```bash
   docker-compose logs postgres
   ```

## 📞 Support

For deployment issues:
- Check the logs first
- Review environment variables
- Ensure all services are running
- Contact support if issues persist

---

**Happy Deploying! 🚀**
