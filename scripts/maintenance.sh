#!/bin/bash

# Samadhan Maintenance Script
# This script provides common maintenance tasks for the Samadhan application

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Default values
ENVIRONMENT="development"
COMPOSE_FILE=""
ENV_FILE=""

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
Usage: $0 <command> [options]

Maintenance commands for Samadhan application.

COMMANDS:
    backup          Create database backup
    restore         Restore database from backup
    logs            Show application logs
    shell           Open shell in application container
    db-shell        Open database shell
    redis-shell     Open Redis shell
    status          Show service status
    restart         Restart services
    update          Update application (pull + restart)
    cleanup         Clean up Docker resources
    migrate         Run database migrations
    collectstatic   Collect static files (if applicable)
    scale           Scale services

OPTIONS:
    -e, --environment    Target environment (development|production) [default: development]
    -f, --follow         Follow logs (for logs command)
    -n, --lines          Number of log lines to show [default: 100]
    -s, --service        Target specific service
    -h, --help           Show this help message

EXAMPLES:
    $0 backup -e production                    # Backup production database
    $0 restore backup.sql -e production        # Restore from backup
    $0 logs -f                                # Follow logs
    $0 logs -s backend -n 50                  # Show 50 lines of backend logs
    $0 shell -s backend                       # Open shell in backend container
    $0 restart -s nginx                       # Restart only nginx service
    $0 scale backend=3                        # Scale backend to 3 instances

EOF
}

# Setup environment
setup_environment() {
    if [[ "$ENVIRONMENT" == "production" ]]; then
        COMPOSE_FILE="docker-compose.production.yml"
        ENV_FILE="env/.env.production"
    else
        COMPOSE_FILE="docker-compose.yml"
        ENV_FILE="env/.env.development"
    fi
    
    cd "$PROJECT_ROOT"
    
    if [[ ! -f "$COMPOSE_FILE" ]]; then
        print_error "Compose file not found: $COMPOSE_FILE"
        exit 1
    fi
    
    if [[ ! -f "$ENV_FILE" ]]; then
        print_error "Environment file not found: $ENV_FILE"
        exit 1
    fi
}

# Backup database
backup_database() {
    local backup_file="$1"
    
    if [[ -z "$backup_file" ]]; then
        local timestamp=$(date +%Y%m%d_%H%M%S)
        backup_file="backups/samadhan_${ENVIRONMENT}_${timestamp}.sql"
    fi
    
    mkdir -p "$(dirname "$backup_file")"
    
    print_status "Creating database backup: $backup_file"
    
    if ! docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" ps postgres | grep -q "Up"; then
        print_error "Database container is not running"
        exit 1
    fi
    
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T postgres \
        pg_dump -U "$(grep DB_USER $ENV_FILE | cut -d'=' -f2)" \
        "$(grep DB_NAME $ENV_FILE | cut -d'=' -f2)" > "$backup_file"
    
    if [[ $? -eq 0 ]]; then
        print_success "Backup created: $backup_file"
        print_status "Backup size: $(du -h "$backup_file" | cut -f1)"
    else
        print_error "Backup failed"
        exit 1
    fi
}

# Restore database
restore_database() {
    local backup_file="$1"
    
    if [[ -z "$backup_file" ]]; then
        print_error "Backup file not specified"
        exit 1
    fi
    
    if [[ ! -f "$backup_file" ]]; then
        print_error "Backup file not found: $backup_file"
        exit 1
    fi
    
    print_warning "This will replace the current database with the backup"
    read -p "Are you sure? (y/N) " -n 1 -r
    echo
    
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_status "Restore cancelled"
        exit 0
    fi
    
    print_status "Restoring database from: $backup_file"
    
    # Stop backend to prevent connections
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" stop backend celery-worker celery-beat
    
    # Restore database
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T postgres \
        psql -U "$(grep DB_USER $ENV_FILE | cut -d'=' -f2)" \
        -d "$(grep DB_NAME $ENV_FILE | cut -d'=' -f2)" < "$backup_file"
    
    if [[ $? -eq 0 ]]; then
        print_success "Database restored successfully"
        # Restart services
        docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" start backend celery-worker celery-beat
    else
        print_error "Restore failed"
        exit 1
    fi
}

# Show logs
show_logs() {
    local service="$1"
    local follow="$2"
    local lines="$3"
    
    local cmd="docker-compose -f $COMPOSE_FILE --env-file $ENV_FILE logs"
    
    if [[ "$follow" == true ]]; then
        cmd="$cmd -f"
    fi
    
    if [[ -n "$lines" ]]; then
        cmd="$cmd --tail=$lines"
    fi
    
    if [[ -n "$service" ]]; then
        cmd="$cmd $service"
    fi
    
    print_status "Showing logs..."
    eval "$cmd"
}

# Open shell
open_shell() {
    local service="$1"
    
    if [[ -z "$service" ]]; then
        service="backend"
    fi
    
    print_status "Opening shell in $service container..."
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec "$service" /bin/bash
}

# Open database shell
open_db_shell() {
    print_status "Opening database shell..."
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec postgres \
        psql -U "$(grep DB_USER $ENV_FILE | cut -d'=' -f2)" \
        -d "$(grep DB_NAME $ENV_FILE | cut -d'=' -f2)"
}

# Open Redis shell
open_redis_shell() {
    print_status "Opening Redis shell..."
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec redis redis-cli
}

# Show status
show_status() {
    print_status "Service status:"
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" ps
    
    print_status "System resources:"
    docker system df
    
    print_status "Container stats:"
    docker stats --no-stream $(docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" ps -q)
}

# Restart services
restart_services() {
    local service="$1"
    
    if [[ -n "$service" ]]; then
        print_status "Restarting $service..."
        docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" restart "$service"
    else
        print_status "Restarting all services..."
        docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" restart
    fi
    
    print_success "Services restarted"
}

# Update application
update_application() {
    print_status "Updating application..."
    
    # Pull latest code (if in development)
    if [[ "$ENVIRONMENT" == "development" ]] && git rev-parse --git-dir > /dev/null 2>&1; then
        print_status "Pulling latest code..."
        git pull
    fi
    
    # Rebuild and restart
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" build --pull
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d
    
    # Run migrations
    print_status "Running migrations..."
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T backend \
        python -m alembic upgrade head
    
    print_success "Application updated"
}

# Cleanup Docker resources
cleanup_docker() {
    print_status "Cleaning up Docker resources..."
    
    # Remove unused images
    docker image prune -f
    
    # Remove unused containers
    docker container prune -f
    
    # Remove unused networks
    docker network prune -f
    
    # Remove unused build cache
    docker builder prune -f
    
    print_success "Cleanup completed"
    docker system df
}

# Run database migrations
run_migrations() {
    print_status "Running database migrations..."
    
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T backend \
        python -m alembic upgrade head
    
    if [[ $? -eq 0 ]]; then
        print_success "Migrations completed"
    else
        print_error "Migrations failed"
        exit 1
    fi
}

# Scale services
scale_services() {
    local scale_args="$1"
    
    if [[ -z "$scale_args" ]]; then
        print_error "Scale arguments not specified (e.g., backend=3)"
        exit 1
    fi
    
    print_status "Scaling services: $scale_args"
    docker-compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d --scale "$scale_args"
    
    print_success "Services scaled"
}

# Parse command line arguments
COMMAND=""
SERVICE=""
FOLLOW=false
LINES=""
BACKUP_FILE=""

while [[ $# -gt 0 ]]; do
    case $1 in
        backup|restore|logs|shell|db-shell|redis-shell|status|restart|update|cleanup|migrate|scale)
            COMMAND="$1"
            shift
            ;;
        -e|--environment)
            ENVIRONMENT="$2"
            shift 2
            ;;
        -s|--service)
            SERVICE="$2"
            shift 2
            ;;
        -f|--follow)
            FOLLOW=true
            shift
            ;;
        -n|--lines)
            LINES="$2"
            shift 2
            ;;
        -h|--help)
            print_usage
            exit 0
            ;;
        *)
            if [[ -z "$BACKUP_FILE" && ("$COMMAND" == "restore" || "$COMMAND" == "backup" || "$COMMAND" == "scale") ]]; then
                BACKUP_FILE="$1"
            else
                print_error "Unknown option: $1"
                print_usage
                exit 1
            fi
            shift
            ;;
    esac
done

# Validate command
if [[ -z "$COMMAND" ]]; then
    print_error "Command not specified"
    print_usage
    exit 1
fi

# Setup environment
setup_environment

# Execute command
case $COMMAND in
    backup)
        backup_database "$BACKUP_FILE"
        ;;
    restore)
        restore_database "$BACKUP_FILE"
        ;;
    logs)
        show_logs "$SERVICE" "$FOLLOW" "$LINES"
        ;;
    shell)
        open_shell "$SERVICE"
        ;;
    db-shell)
        open_db_shell
        ;;
    redis-shell)
        open_redis_shell
        ;;
    status)
        show_status
        ;;
    restart)
        restart_services "$SERVICE"
        ;;
    update)
        update_application
        ;;
    cleanup)
        cleanup_docker
        ;;
    migrate)
        run_migrations
        ;;
    scale)
        scale_services "$BACKUP_FILE"
        ;;
    *)
        print_error "Unknown command: $COMMAND"
        exit 1
        ;;
esac