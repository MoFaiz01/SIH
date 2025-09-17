#!/bin/bash

set -e

echo "Starting Samadhan Backend..."
echo "Environment: ${ENVIRONMENT:-development}"

# Function to wait for a service
wait_for_service() {
    local host=$1
    local port=$2
    local service=$3
    
    echo "Waiting for $service at $host:$port..."
    while ! nc -z $host $port; do
        sleep 1
    done
    echo "$service is ready!"
}

# Wait for PostgreSQL
if [ "${DATABASE_URL}" ]; then
    DB_HOST=$(echo $DATABASE_URL | sed 's/.*@\([^:]*\):.*/\1/')
    DB_PORT=$(echo $DATABASE_URL | sed 's/.*:\([0-9]*\)\/.*/\1/')
    wait_for_service $DB_HOST $DB_PORT "PostgreSQL"
fi

# Wait for Redis
if [ "${REDIS_URL}" ]; then
    REDIS_HOST=$(echo $REDIS_URL | sed 's|redis://[^@]*@\([^:]*\):.*|\1|')
    if [ "$REDIS_HOST" = "$REDIS_URL" ]; then
        REDIS_HOST=$(echo $REDIS_URL | sed 's|redis://\([^:]*\):.*|\1|')
    fi
    REDIS_PORT=$(echo $REDIS_URL | sed 's|.*:\([0-9]*\)/.*|\1|')
    wait_for_service $REDIS_HOST $REDIS_PORT "Redis"
fi

# Run database migrations
echo "Running database migrations..."
alembic upgrade head

# Initialize database if needed
if [ "${ENVIRONMENT}" = "production" ] || [ "${INIT_DB}" = "true" ]; then
    echo "Initializing database..."
    python -c "
from app.services.db_init import init_database
import sys
try:
    init_database()
    print('Database initialization completed successfully')
except Exception as e:
    print(f'Database initialization failed: {e}')
    if '${ENVIRONMENT}' == 'production':
        sys.exit(1)
"
fi

# Create uploads directory if it doesn't exist
mkdir -p /app/uploads
mkdir -p /app/logs

echo "Starting application with command: $@"

# Execute the main command
exec "$@"