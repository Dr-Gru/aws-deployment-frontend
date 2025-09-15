# Docker Setup for Urembo Hub

This document provides instructions for running the Urembo Hub application using Docker.

## Prerequisites

- Docker (version 20.10 or higher)
- Docker Compose (version 2.0 or higher)
- Make (optional, for simplified commands)

## Quick Start

### Production Environment

1. **Build and start all services:**
   ```bash
   make build
   make up
   ```
   
   Or using docker-compose directly:
   ```bash
   docker-compose build
   docker-compose up -d
   ```

2. **Run database migrations:**
   ```bash
   make db-migrate
   ```

3. **Seed the database (optional):**
   ```bash
   make db-seed
   ```

4. **Access the application:**
   - Frontend: http://localhost
   - Backend API: http://localhost:3000
   - Database: localhost:5432

### Development Environment

1. **Start development containers:**
   ```bash
   make dev-up
   ```
   
   Or using docker-compose directly:
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

2. **Access the application:**
   - Frontend: http://localhost:8080
   - Backend API: http://localhost:3000
   - Database: localhost:5432

## Services

### Frontend (React + Vite)
- **Production**: Nginx server serving built React app
- **Development**: Vite dev server with hot reload
- **Port**: 80 (production), 8080 (development)

### Backend (NestJS + Prisma)
- **Production**: Built Node.js application
- **Development**: NestJS with watch mode
- **Port**: 3000
- **Health Check**: `/health` endpoint

### Database (PostgreSQL)
- **Version**: PostgreSQL 15
- **Port**: 5432
- **Database**: `urembo_hub` (production), `urembo_hub_dev` (development)

## Environment Variables

### Backend Environment Variables

Create a `.env` file in the `urembo-hub-api` directory:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@postgres:5432/urembo_hub"

# JWT
JWT_SECRET="your_jwt_secret_key_here"

# Server
PORT=3000
NODE_ENV=production

# Email (optional)
RESEND_API_KEY="your_resend_api_key"

# Payment Providers (optional)
PAYSTACK_SECRET_KEY="your_paystack_secret_key"
STRIPE_SECRET_KEY="your_stripe_secret_key"

# MPesa (optional)
MPESA_CONSUMER_KEY="your_mpesa_consumer_key"
MPESA_CONSUMER_SECRET="your_mpesa_consumer_secret"
MPESA_PASSKEY="your_mpesa_passkey"
MPESA_SHORT_CODE="your_mpesa_short_code"
```

## Useful Commands

### Using Make (Recommended)

```bash
# Production
make build          # Build all images
make up             # Start production containers
make down           # Stop production containers
make logs           # View logs
make db-migrate     # Run database migrations
make db-seed        # Seed database

# Development
make dev-up         # Start development containers
make dev-down       # Stop development containers
make dev-logs       # View development logs

# Cleanup
make clean          # Remove containers and volumes
make clean-all      # Remove everything including images
```

### Using Docker Compose Directly

```bash
# Production
docker-compose build
docker-compose up -d
docker-compose down
docker-compose logs -f

# Development
docker-compose -f docker-compose.dev.yml up -d
docker-compose -f docker-compose.dev.yml down
docker-compose -f docker-compose.dev.yml logs -f
```

### Individual Service Commands

```bash
# Build specific service
docker-compose build frontend
docker-compose build backend

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f frontend

# Execute commands in running container
docker-compose exec backend npx prisma studio
docker-compose exec backend npm run db:seed:all
```

## Database Operations

### Migrations
```bash
# Run migrations
docker-compose exec backend npx prisma migrate deploy

# Create new migration
docker-compose exec backend npx prisma migrate dev --name migration_name
```

### Seeding
```bash
# Seed all data
docker-compose exec backend npm run db:seed:all

# Seed specific data
docker-compose exec backend npm run db:seed:admin
docker-compose exec backend npm run db:seed:onboarding
```

### Prisma Studio
```bash
# Open Prisma Studio
docker-compose exec backend npx prisma studio
```

## Troubleshooting

### Common Issues

1. **Port conflicts**: Make sure ports 80, 3000, and 5432 are not in use
2. **Database connection issues**: Wait for PostgreSQL to be ready before starting backend
3. **Build failures**: Check Docker daemon is running and has enough resources

### Health Checks

All services include health checks:
- Frontend: `http://localhost/health`
- Backend: `http://localhost:3000/health`
- Database: Built-in PostgreSQL health check

### Logs

View logs for troubleshooting:
```bash
# All services
make logs

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Reset Everything

To completely reset the environment:
```bash
make clean-all
make build
make up
make db-migrate
make db-seed
```

## Production Deployment

For production deployment:

1. **Update environment variables** in `docker-compose.yml`
2. **Use proper secrets** for JWT_SECRET and database passwords
3. **Configure reverse proxy** (nginx/traefik) for SSL termination
4. **Set up monitoring** and logging
5. **Configure backups** for the database volume

## Security Considerations

- Change default passwords in production
- Use proper JWT secrets
- Configure firewall rules
- Enable SSL/TLS
- Regular security updates
- Monitor container logs

