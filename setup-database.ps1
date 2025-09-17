param(
    [string]$Mode = "dev",
    [switch]$WithTestData,
    [switch]$Reset,
    [switch]$Help
)

if ($Help) {
    Write-Host "Samadhan Database Setup Script"
    Write-Host ""
    Write-Host "Usage: .\setup-database.ps1 [options]"
    Write-Host ""
    Write-Host "Options:"
    Write-Host "    -Mode <dev|prod>     Setup mode (default: dev)"
    Write-Host "    -WithTestData        Include test data"
    Write-Host "    -Reset              Reset all data"
    Write-Host "    -Help               Show this help"
    Write-Host ""
    Write-Host "Examples:"
    Write-Host "    .\setup-database.ps1                          # Basic dev setup"
    Write-Host "    .\setup-database.ps1 -WithTestData           # Dev with test data"
    Write-Host "    .\setup-database.ps1 -Reset -WithTestData    # Fresh setup with test data"
    Write-Host "    .\setup-database.ps1 -Mode prod              # Production setup"
    Write-Host ""
    Write-Host "This script will:"
    Write-Host "1. Start PostgreSQL with PostGIS using Docker"
    Write-Host "2. Start Redis and MinIO services"
    Write-Host "3. Initialize database schema"
    Write-Host "4. Set up admin user and departments"
    Write-Host "5. Optionally add test data"
    exit 0
}

$ErrorActionPreference = "Stop"

Write-Host "============================================================" -ForegroundColor Green
Write-Host "SAMADHAN DATABASE SETUP" -ForegroundColor Green
Write-Host "Mode: $Mode" -ForegroundColor Yellow
if ($WithTestData) { Write-Host "Including test data" -ForegroundColor Yellow }
if ($Reset) { Write-Host "Resetting all data" -ForegroundColor Red }
Write-Host "============================================================" -ForegroundColor Green

# Check if Docker is installed and running
Write-Host "Checking Docker installation..." -ForegroundColor Cyan
try {
    $dockerVersion = docker version --format '{{.Server.Version}}' 2>$null
    if (!$dockerVersion) {
        throw "Docker is not running"
    }
    Write-Host "Docker is running (version: $dockerVersion)" -ForegroundColor Green
} 
catch {
    Write-Host "Docker is not installed or not running" -ForegroundColor Red
    Write-Host "Please install Docker Desktop and ensure it is running" -ForegroundColor Red
    exit 1
}

# Check if docker-compose is available
try {
    docker-compose version > $null
    $composeCmd = "docker-compose"
} 
catch {
    try {
        docker compose version > $null
        $composeCmd = "docker compose"
    } 
    catch {
        Write-Host "Docker Compose not found" -ForegroundColor Red
        exit 1
    }
}

Write-Host "Docker Compose is available" -ForegroundColor Green

# Reset data if requested
if ($Reset) {
    Write-Host "Resetting database infrastructure..." -ForegroundColor Red
    Write-Host "This will delete all existing data. Press Ctrl+C to cancel, or Enter to continue..."
    Read-Host
    
    # Stop and remove containers
    & $composeCmd -f docker-compose.db.yml down -v --remove-orphans
    
    # Remove volumes
    docker volume prune -f
    
    Write-Host "Reset completed" -ForegroundColor Green
}

# Start database services
Write-Host "Starting database services..." -ForegroundColor Cyan
try {
    & $composeCmd -f docker-compose.db.yml up -d
    
    # Wait for services to be healthy
    Write-Host "Waiting for services to be ready..." -ForegroundColor Cyan
    $maxAttempts = 30
    $attempt = 0
    
    while ($true) {
        $attempt++
        Start-Sleep 2
        
        # Check PostgreSQL
        $pgReady = docker exec samadhan_postgres pg_isready -U samadhan_user -d samadhan_db 2>$null
        $redisReady = docker exec samadhan_redis redis-cli ping 2>$null
        
        if ($pgReady -match "accepting connections" -and $redisReady -match "PONG") {
            Write-Host "All services are ready" -ForegroundColor Green
            break
        }
        
        if ($attempt -ge $maxAttempts) {
            throw "Services failed to start within timeout"
        }
        
        Write-Host "Waiting for services... ($attempt/$maxAttempts)" -ForegroundColor Yellow
    }
} 
catch {
    Write-Host "Failed to start services: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Set up environment for database initialization
$env:DATABASE_URL = "postgresql://samadhan_user:samadhan_pass@localhost:5432/samadhan_db"

# Copy PostgreSQL environment file
Write-Host "Setting up environment..." -ForegroundColor Cyan
if (Test-Path "backend\.env.postgresql") {
    Copy-Item "backend\.env.postgresql" "backend\.env" -Force
    Write-Host "Configured for PostgreSQL" -ForegroundColor Green
} 
else {
    Write-Host "PostgreSQL environment file not found" -ForegroundColor Red
    exit 1
}

# Initialize Python virtual environment if needed
Write-Host "Setting up Python environment..." -ForegroundColor Cyan
if (!(Test-Path "backend\venv\Scripts\python.exe")) {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Yellow
    Set-Location backend
    python -m venv venv
    & "venv\Scripts\pip.exe" install -r requirements.txt
    Set-Location ..
}

Write-Host "Python environment ready" -ForegroundColor Green

# Run database initialization
Write-Host "Initializing database..." -ForegroundColor Cyan
try {
    Set-Location backend
    
    if ($WithTestData) {
        & "venv\Scripts\python.exe" -m app.services.db_init --with-test-data
    } 
    else {
        & "venv\Scripts\python.exe" -m app.services.db_init
    }
    
    if ($LASTEXITCODE -ne 0) {
        throw "Database initialization failed"
    }
    
    Write-Host "Database initialized successfully" -ForegroundColor Green
} 
catch {
    Write-Host "Database initialization failed: $($_.Exception.Message)" -ForegroundColor Red
    Set-Location ..
    exit 1
} 
finally {
    Set-Location ..
}

# Run Alembic migrations
Write-Host "Running database migrations..." -ForegroundColor Cyan
try {
    Set-Location backend
    & "venv\Scripts\alembic.exe" upgrade head
    
    if ($LASTEXITCODE -ne 0) {
        throw "Migration failed"
    }
    
    Write-Host "Migrations completed" -ForegroundColor Green
} 
catch {
    Write-Host "Migration failed: $($_.Exception.Message)" -ForegroundColor Red
    Set-Location ..
    exit 1
} 
finally {
    Set-Location ..
}

# Display connection information
Write-Host "============================================================" -ForegroundColor Green
Write-Host "DATABASE SETUP COMPLETED SUCCESSFULLY!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green

Write-Host ""
Write-Host "Service URLs:" -ForegroundColor Cyan
Write-Host "PostgreSQL: localhost:5432" -ForegroundColor White
Write-Host "PgAdmin: http://localhost:5050" -ForegroundColor White
Write-Host "Redis: localhost:6379" -ForegroundColor White
Write-Host "Redis Insight: http://localhost:8001" -ForegroundColor White  
Write-Host "MinIO Console: http://localhost:9001" -ForegroundColor White
Write-Host "MinIO API: http://localhost:9000" -ForegroundColor White

Write-Host ""
Write-Host "Default Credentials:" -ForegroundColor Cyan
Write-Host "Database: samadhan_user / samadhan_pass" -ForegroundColor White
Write-Host "PgAdmin: admin@samadhan.com / admin123" -ForegroundColor White
Write-Host "MinIO: minioadmin / minioadmin" -ForegroundColor White
Write-Host "App Admin: admin@samadhan.com / secure_admin_password_123" -ForegroundColor White

if ($WithTestData) {
    Write-Host "Test User: citizen@test.com / testpassword" -ForegroundColor White
}

Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "1. Start the FastAPI backend: cd backend && python -m app.main" -ForegroundColor White
Write-Host "2. Start the React Native app: cd mobile-app && npm start" -ForegroundColor White
Write-Host "3. Access admin panel: http://localhost:8000/admin" -ForegroundColor White

Write-Host "============================================================" -ForegroundColor Green