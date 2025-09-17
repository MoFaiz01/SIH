# Samadhan Project Makefile
# Provides shortcuts for common development and deployment tasks

.PHONY: help install install-dev test lint format clean build deploy-dev deploy-prod backup logs shell

# Default target
help:
	@echo "Samadhan Project - Available Commands:"
	@echo ""
	@echo "Development:"
	@echo "  install      - Install production dependencies"
	@echo "  install-dev  - Install development dependencies"
	@echo "  test         - Run all tests"
	@echo "  lint         - Run linting tools"
	@echo "  format       - Format code with black and isort"
	@echo "  clean        - Clean up build artifacts and cache files"
	@echo ""
	@echo "Docker & Deployment:"
	@echo "  build        - Build Docker images"
	@echo "  deploy-dev   - Deploy development environment"
	@echo "  deploy-prod  - Deploy production environment"
	@echo "  backup       - Create database backup"
	@echo "  logs         - Show application logs"
	@echo "  shell        - Open shell in backend container"
	@echo ""
	@echo "Database:"
	@echo "  migrate      - Run database migrations"
	@echo "  db-shell     - Open database shell"
	@echo ""

# Installation
install:
	cd backend && pip install -r ../requirements.txt

install-dev:
	cd backend && pip install -r ../requirements-dev.txt
	pre-commit install

# Testing
test:
	cd backend && python -m pytest tests/ -v --cov=app --cov-report=html --cov-report=term

test-fast:
	cd backend && python -m pytest tests/ -x --ff

# Code Quality
lint:
	cd backend && flake8 app/
	cd backend && mypy app/
	cd backend && bandit -r app/
	cd backend && safety check

format:
	cd backend && black app/ tests/
	cd backend && isort app/ tests/

format-check:
	cd backend && black --check app/ tests/
	cd backend && isort --check-only app/ tests/

# Cleanup
clean:
	find . -type f -name "*.pyc" -delete
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type d -name "*.egg-info" -exec rm -rf {} +
	find . -name ".pytest_cache" -exec rm -rf {} +
	find . -name ".coverage" -delete
	find . -name "htmlcov" -exec rm -rf {} +

# Docker Operations
build:
	docker-compose -f docker-compose.yml build
	docker-compose -f docker-compose.production.yml build

build-prod:
	docker-compose -f docker-compose.production.yml build --no-cache

# Development Deployment
deploy-dev:
	./scripts/deploy.sh -e development

deploy-dev-quick:
	./scripts/deploy.sh -e development -q

# Production Deployment
deploy-prod:
	./scripts/deploy.sh -e production -b

deploy-prod-quick:
	./scripts/deploy.sh -e production -b -q

# Container Management
up:
	docker-compose up -d

up-prod:
	docker-compose -f docker-compose.production.yml up -d

down:
	docker-compose down

down-prod:
	docker-compose -f docker-compose.production.yml down

restart:
	docker-compose restart

restart-prod:
	docker-compose -f docker-compose.production.yml restart

# Logs
logs:
	docker-compose logs -f

logs-backend:
	docker-compose logs -f backend

logs-db:
	docker-compose logs -f postgres

logs-prod:
	docker-compose -f docker-compose.production.yml logs -f

# Database Operations
migrate:
	./scripts/maintenance.sh migrate -e development

migrate-prod:
	./scripts/maintenance.sh migrate -e production

db-shell:
	./scripts/maintenance.sh db-shell -e development

db-shell-prod:
	./scripts/maintenance.sh db-shell -e production

# Backup Operations
backup:
	./scripts/maintenance.sh backup -e development

backup-prod:
	./scripts/maintenance.sh backup -e production

# Shell Access
shell:
	./scripts/maintenance.sh shell -s backend -e development

shell-prod:
	./scripts/maintenance.sh shell -s backend -e production

# Monitoring
status:
	./scripts/maintenance.sh status -e development

status-prod:
	./scripts/maintenance.sh status -e production

# Cleanup
cleanup:
	./scripts/maintenance.sh cleanup

# Security
security-check:
	cd backend && bandit -r app/
	cd backend && safety check
	docker run --rm -v "$(PWD)":/app clair-scanner:latest

# Performance Testing (requires k6)
perf-test:
	@if command -v k6 >/dev/null 2>&1; then \
		k6 run tests/performance/api-test.js; \
	else \
		echo "k6 not installed. Please install k6 for performance testing."; \
	fi

# Documentation
docs:
	cd docs && make html

docs-serve:
	cd docs/_build/html && python -m http.server 8080

# Git hooks
pre-commit-all:
	pre-commit run --all-files

# Environment setup
setup-env:
	cp env/.env.template env/.env.development
	@echo "Environment file created at env/.env.development"
	@echo "Please edit this file with your configuration values"

# Reset everything (use with caution)
reset: down clean
	docker system prune -f
	docker volume prune -f
	@echo "All Docker resources cleaned up"

# Health checks
health-dev:
	curl -f http://localhost:8000/health || echo "Development server not responding"

health-prod:
	curl -f https://yourdomain.com/health || echo "Production server not responding"