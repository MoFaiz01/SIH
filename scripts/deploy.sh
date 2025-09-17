#!/bin/bash

# Samadhan Deployment Script
# This script helps deploy the Samadhan application in different environments

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
ENVIRONMENT="development"
COMPOSE_FILE=""
ENV_FILE=""
BACKUP_DB=false
SKIP_BUILD=false
QUICK_MODE=false
VERBOSE=false

# Script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_usage() {
    cat << EOF
Usage: $0 [OPTIONS]

Deploy Samadhan application using Docker Compose.

OPTIONS:
    -e, --environment    Target environment (development|production) [default: development]
    -b, --backup-db      Create database backup before deployment
    -s, --skip-build     Skip building Docker images
    -q, --quick          Quick deployment (skip health checks and cleanup)
    -v, --verbose        Enable verbose output
    -h, --help           Show this help message

EXAMPLES:
    $0                                          # Deploy development environment
    $0 -e production                           # Deploy production environment
    $0 -e production -b                        # Deploy production with database backup
    $0 -e development -s                       # Deploy development, skip build
    $0 -e production -b -v                     # Deploy production with backup and verbose output

ENVIRONMENT FILES:
    Development: env/.env.development
    Production:  env/.env.production

COMPOSE FILES:
    Development: docker-compose.yml
    Production:  docker-compose.production.yml

EOF
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -e|--environment)
            ENVIRONMENT="$2"
            shift 2
            ;;
        -b|--backup-db)
            BACKUP_DB=true
            shift
            ;;
        -s|--skip-build)
            SKIP_BUILD=true
            shift
            ;;
        -q|--quick)
            QUICK_MODE=true
            shift
            ;;
        -v|--verbose)
            VERBOSE=true
            shift
            ;;
        -h|--help)
            print_usage
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            print_usage
            exit 1
            ;;
    esac
done

# Validate environment
if [[ "$ENVIRONMENT" != "development" && "$ENVIRONMENT" != "production" ]]; then
    print_error "Invalid environment: $ENVIRONMENT. Must be 'development' or 'production'"
    exit 1
fi

# Set compose file and env file based on environment
if [[ "$ENVIRONMENT" == "production" ]]; then
    COMPOSE_FILE="docker-compose.production.yml"
    ENV_FILE="env/.env.production"
else
    COMPOSE_FILE="docker-compose.yml"
    ENV_FILE="env/.env.development"
fi

# Enable verbose mode if requested
if [[ "$VERBOSE" == true ]]; then
    set -x
fi

print_status "Starting deployment for $ENVIRONMENT environment"
print_status "Using compose file: $COMPOSE_FILE"
print_status "Using environment file: $ENV_FILE"

# Change to project root directory
cd "$PROJECT_ROOT"

# Check if required files exist
if [[ ! -f "$COMPOSE_FILE" ]]; then
    print_error "Compose file not found: $COMPOSE_FILE"
    exit 1
fi

if [[ ! -f "$ENV_FILE" ]]; then
    print_error "Environment file not found: $ENV_FILE"
    print_warning "You can create it from the template: env/.env.template"
    exit 1
fi

# Check if Docker and Docker Compose are installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed or not in PATH"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed or not in PATH"
    exit 1
fi

# Function to create database backup
create_backup() {
    if [[ "$BACKUP_DB" == true ]]; then
        print_status "Creating database backup..."
        
        BACKUP_DIR="backups"
        TIMESTAMP=$(date +%Y%m%d_%H%M%S)
        BACKUP_FILE="samadhan_${ENVIRONMENT}_${TIMESTAMP}.sql"
        
        mkdir -p "$BACKUP_DIR"
        
        # Check if database container is running
        if docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" ps postgres | grep -q "Up"; then
            # Create backup using pg_dump
            docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T postgres \
                pg_dump -U "$(grep DB_USER $ENV_FILE | cut -d'=' -f2)" \
                "$(grep DB_NAME $ENV_FILE | cut -d'=' -f2)" > "$BACKUP_DIR/$BACKUP_FILE"
            
            if [[ $? -eq 0 ]]; then
                print_success "Database backup created: $BACKUP_DIR/$BACKUP_FILE"
            else
                print_error "Failed to create database backup"
                exit 1
            fi
        else
            print_warning "Database container is not running, skipping backup"
        fi
    fi
}

# Function to build images
build_images() {
    if [[ "$SKIP_BUILD" != true ]]; then
        print_status "Building Docker images..."
        docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" build --no-cache
        
        if [[ $? -eq 0 ]]; then
            print_success "Docker images built successfully"
        else
            print_error "Failed to build Docker images"
            exit 1
        fi
    else
        print_status "Skipping image build as requested"
    fi
}

# Function to deploy services
deploy_services() {
    print_status "Deploying services..."
    
    # Pull latest images for external services
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" pull
    
    # Start services
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d
    
    if [[ $? -eq 0 ]]; then
        print_success "Services deployed successfully"
    else
        print_error "Failed to deploy services"
        exit 1
    fi
}

# Function to wait for services to be ready
wait_for_services() {
    if [[ "$QUICK_MODE" != true ]]; then
        print_status "Waiting for services to be ready..."
        
        # Wait for database
        print_status "Waiting for database..."
        timeout 60 bash -c 'until docker-compose -f "$1" --env-file "$2" exec -T postgres pg_isready -U "$(grep DB_USER $2 | cut -d=f2)" > /dev/null 2>&1; do sleep 1; done' -- "$COMPOSE_FILE" "$ENV_FILE"
        
        # Wait for Redis
        print_status "Waiting for Redis..."
        timeout 60 bash -c 'until docker-compose -f "$1" --env-file "$2" exec -T redis redis-cli ping > /dev/null 2>&1; do sleep 1; done' -- "$COMPOSE_FILE" "$ENV_FILE"
        
        # Wait for backend health check
        print_status "Waiting for backend..."
        timeout 120 bash -c 'until curl -f http://localhost:8000/health > /dev/null 2>&1; do sleep 2; done'
        
        print_success "All services are ready"
    else
        print_status "Skipping health checks in quick mode"
        sleep 5  # Give services a moment to start
    fi
}

# Function to run database migrations
run_migrations() {
    print_status "Running database migrations..."
    
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T backend \
        python -m alembic upgrade head
    
    if [[ $? -eq 0 ]]; then
        print_success "Database migrations completed"
    else
        print_error "Database migrations failed"
        exit 1
    fi
}

# Function to cleanup old images and containers
cleanup() {
    if [[ "$QUICK_MODE" != true ]]; then
        print_status "Cleaning up old Docker resources..."
        
        # Remove unused images
        docker image prune -f
        
        # Remove unused containers
        docker container prune -f
        
        # Remove unused volumes (be careful with this)
        # docker volume prune -f
        
        print_success "Cleanup completed"
    else
        print_status "Skipping cleanup in quick mode"
    fi
}

# Function to display deployment status
show_status() {
    print_status "Deployment status:"
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" ps
    
    print_status "Service URLs:"
    echo "  Application: http://localhost:8000"
    echo "  Admin Panel: http://localhost:8000/admin"
    
    if [[ "$ENVIRONMENT" == "development" ]]; then
        echo "  API Docs: http://localhost:8000/docs"
        echo "  PgAdmin: http://localhost:5050"
        echo "  MinIO Console: http://localhost:9001"
        echo "  Grafana: http://localhost:3000"
        echo "  Prometheus: http://localhost:9090"
    fi
}

# Main deployment flow
main() {
    print_status "=== Samadhan Deployment Started ==="
    
    # Create backup if requested
    create_backup
    
    # Build images
    build_images
    
    # Deploy services
    deploy_services
    
    # Wait for services
    wait_for_services
    
    # Run migrations
    run_migrations
    
    # Cleanup
    cleanup
    
    # Show status
    show_status
    
    print_success "=== Deployment completed successfully! ==="
    
    if [[ "$ENVIRONMENT" == "production" ]]; then
        print_warning "IMPORTANT: Make sure to:"
        print_warning "1. Update DNS records to point to your server"
        print_warning "2. Configure SSL certificates for HTTPS"
        print_warning "3. Set up regular database backups"
        print_warning "4. Monitor application logs and metrics"
    fi
}

# Handle script interruption
trap 'print_error "Deployment interrupted"; exit 1' INT TERM

# Run main function
main