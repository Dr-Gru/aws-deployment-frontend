# Makefile for Urembo Hub Docker operations

.PHONY: help build up down logs clean dev-up dev-down dev-logs

# Default target
help:
	@echo "Available commands:"
	@echo "  build     - Build all Docker images"
	@echo "  up        - Start production containers"
	@echo "  down      - Stop production containers"
	@echo "  logs      - Show logs for all containers"
	@echo "  clean     - Remove all containers, networks, and volumes"
	@echo "  dev-up    - Start development containers"
	@echo "  dev-down  - Stop development containers"
	@echo "  dev-logs  - Show logs for development containers"
	@echo "  db-migrate - Run database migrations"
	@echo "  db-seed   - Seed the database"

# Production commands
build:
	docker-compose build

up:
	docker-compose up -d

down:
	docker-compose down

logs:
	docker-compose logs -f

# Development commands
dev-up:
	docker-compose -f docker-compose.dev.yml up -d

dev-down:
	docker-compose -f docker-compose.dev.yml down

dev-logs:
	docker-compose -f docker-compose.dev.yml logs -f

# Database commands
db-migrate:
	docker-compose exec backend npx prisma migrate deploy

db-seed:
	docker-compose exec backend npm run db:seed:all

# Cleanup commands
clean:
	docker-compose down -v --remove-orphans
	docker system prune -f

clean-all:
	docker-compose down -v --remove-orphans
	docker-compose -f docker-compose.dev.yml down -v --remove-orphans
	docker system prune -af

