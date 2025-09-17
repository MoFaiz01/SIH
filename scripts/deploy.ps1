# Samadhan Deployment Script for Windows
# PowerShell version of the bash deployment script

param(
    [string]$Environment = "development",
    [switch]$BackupDb,
    [switch]$SkipBuild,
    [switch]$Quick,
    [switch]$Verbose,
    [switch]$Help
)

# Colors for output
$Colors = @{
    Red = "Red"
    Green = "Green" 
    Yellow = "Yellow"
    Blue = "Blue"
}

function Write-Status($Message) {
    Write-Host "[INFO] $Message" -ForegroundColor $Colors.Blue
}

function Write-Success($Message) {
    Write-Host "[SUCCESS] $Message" -ForegroundColor $Colors.Green
}

function Write-Warning($Message) {
    Write-Host "[WARNING] $Message" -ForegroundColor $Colors.Yellow
}

function Write-Error($Message) {
    Write-Host "[ERROR] $Message" -ForegroundColor $Colors.Red
}

function Show-Help {
    Write-Host @"
Usage: .\scripts\deploy.ps1 [OPTIONS]

Deploy Samadhan application using Docker Compose.

OPTIONS:
    -Environment    Target environment (development|production) [default: development]
    -BackupDb       Create database backup before deployment
    -SkipBuild      Skip building Docker images
    -Quick          Quick deployment (skip health checks and cleanup)
    -Verbose        Enable verbose output
    -Help           Show this help message

EXAMPLES:
    .\scripts\deploy.ps1                                    # Deploy development environment
    .\scripts\deploy.ps1 -Environment production            # Deploy production environment
    .\scripts\deploy.ps1 -Environment production -BackupDb  # Deploy production with database backup
    .\scripts\deploy.ps1 -Environment development -SkipBuild # Deploy development, skip build

ENVIRONMENT FILES:
    Development: env\.env.development
    Production:  env\.env.production

COMPOSE FILES:
    Development: docker-compose.yml
    Production:  docker-compose.production.yml
"@
}

if ($Help) {
    Show-Help
    exit 0
}

# Validate environment
if ($Environment -notin @("development", "production")) {
    Write-Error "Invalid environment: $Environment. Must be 'development' or 'production'"
    exit 1
}

# Set compose file and env file based on environment
if ($Environment -eq "production") {
    $ComposeFile = "docker-compose.production.yml"
    $EnvFile = "env\.env.production"
} else {
    $ComposeFile = "docker-compose.yml"
    $EnvFile = "env\.env.development"
}

Write-Status "Starting deployment for $Environment environment"
Write-Status "Using compose file: $ComposeFile"
Write-Status "Using environment file: $EnvFile"

# Check if required files exist
if (!(Test-Path $ComposeFile)) {
    Write-Error "Compose file not found: $ComposeFile"
    exit 1
}

if (!(Test-Path $EnvFile)) {
    Write-Error "Environment file not found: $EnvFile"
    Write-Warning "You can create it from the template: env\.env.template"
    exit 1
}

# Check if Docker and Docker Compose are installed
try {
    docker --version | Out-Null
} catch {
    Write-Error "Docker is not installed or not in PATH"
    exit 1
}

try {
    docker-compose --version | Out-Null
} catch {
    Write-Error "Docker Compose is not installed or not in PATH"
    exit 1
}

# Function to create database backup
function Backup-Database {
    if ($BackupDb) {
        Write-Status "Creating database backup..."
        
        $BackupDir = "backups"
        $Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
        $BackupFile = "$BackupDir\samadhan_${Environment}_${Timestamp}.sql"
        
        if (!(Test-Path $BackupDir)) {
            New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
        }
        
        # Check if database container is running
        $PostgresStatus = docker-compose -f $ComposeFile --env-file $EnvFile ps postgres 2>$null
        if ($PostgresStatus -match "Up") {
            # Create backup using pg_dump
            $DbUser = (Get-Content $EnvFile | Where-Object { $_ -match "^DB_USER=" }) -replace "DB_USER=", ""
            $DbName = (Get-Content $EnvFile | Where-Object { $_ -match "^DB_NAME=" }) -replace "DB_NAME=", ""
            
            docker-compose -f $ComposeFile --env-file $EnvFile exec -T postgres pg_dump -U $DbUser $DbName > $BackupFile
            
            if ($LASTEXITCODE -eq 0) {
                Write-Success "Database backup created: $BackupFile"
                $Size = (Get-Item $BackupFile).Length
                Write-Status "Backup size: $([math]::Round($Size/1MB, 2)) MB"
            } else {
                Write-Error "Failed to create database backup"
                exit 1
            }
        } else {
            Write-Warning "Database container is not running, skipping backup"
        }
    }
}

# Function to build images
function Build-Images {
    if (-not $SkipBuild) {
        Write-Status "Building Docker images..."
        docker-compose -f $ComposeFile --env-file $EnvFile build --no-cache
        
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Docker images built successfully"
        } else {
            Write-Error "Failed to build Docker images"
            exit 1
        }
    } else {
        Write-Status "Skipping image build as requested"
    }
}

# Function to deploy services
function Deploy-Services {
    Write-Status "Deploying services..."
    
    # Pull latest images for external services
    docker-compose -f $ComposeFile --env-file $EnvFile pull
    
    # Start services
    docker-compose -f $ComposeFile --env-file $EnvFile up -d
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Services deployed successfully"
    } else {
        Write-Error "Failed to deploy services"
        exit 1
    }
}

# Function to wait for services to be ready
function Wait-ForServices {
    if (-not $Quick) {
        Write-Status "Waiting for services to be ready..."
        
        # Wait for database
        Write-Status "Waiting for database..."
        $timeout = 60
        $elapsed = 0
        do {
            $result = docker-compose -f $ComposeFile --env-file $EnvFile exec -T postgres pg_isready 2>$null
            if ($LASTEXITCODE -eq 0) { break }
            Start-Sleep 1
            $elapsed++
        } while ($elapsed -lt $timeout)
        
        if ($elapsed -ge $timeout) {
            Write-Error "Database failed to start within $timeout seconds"
            exit 1
        }
        
        # Wait for Redis
        Write-Status "Waiting for Redis..."
        $timeout = 60
        $elapsed = 0
        do {
            $result = docker-compose -f $ComposeFile --env-file $EnvFile exec -T redis redis-cli ping 2>$null
            if ($LASTEXITCODE -eq 0) { break }
            Start-Sleep 1
            $elapsed++
        } while ($elapsed -lt $timeout)
        
        # Wait for backend health check
        Write-Status "Waiting for backend..."
        $timeout = 120
        $elapsed = 0
        do {
            try {
                $response = Invoke-WebRequest -Uri "http://localhost:8000/health" -UseBasicParsing -TimeoutSec 2 2>$null
                if ($response.StatusCode -eq 200) { break }
            } catch {
                # Ignore errors and continue waiting
            }
            Start-Sleep 2
            $elapsed += 2
        } while ($elapsed -lt $timeout)
        
        Write-Success "All services are ready"
    } else {
        Write-Status "Skipping health checks in quick mode"
        Start-Sleep 5  # Give services a moment to start
    }
}

# Function to run database migrations
function Run-Migrations {
    Write-Status "Running database migrations..."
    
    docker-compose -f $ComposeFile --env-file $EnvFile exec -T backend python -m alembic upgrade head
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Database migrations completed"
    } else {
        Write-Error "Database migrations failed"
        exit 1
    }
}

# Function to cleanup old images and containers
function Invoke-Cleanup {
    if (-not $Quick) {
        Write-Status "Cleaning up old Docker resources..."
        
        # Remove unused images
        docker image prune -f
        
        # Remove unused containers
        docker container prune -f
        
        Write-Success "Cleanup completed"
    } else {
        Write-Status "Skipping cleanup in quick mode"
    }
}

# Function to display deployment status
function Show-Status {
    Write-Status "Deployment status:"
    docker-compose -f $ComposeFile --env-file $EnvFile ps
    
    Write-Status "Service URLs:"
    Write-Host "  Application: http://localhost:8000" -ForegroundColor White
    Write-Host "  Admin Panel: http://localhost:8000/admin" -ForegroundColor White
    
    if ($Environment -eq "development") {
        Write-Host "  API Docs: http://localhost:8000/docs" -ForegroundColor White
        Write-Host "  PgAdmin: http://localhost:5050" -ForegroundColor White
        Write-Host "  MinIO Console: http://localhost:9001" -ForegroundColor White
        Write-Host "  Grafana: http://localhost:3000" -ForegroundColor White
        Write-Host "  Prometheus: http://localhost:9090" -ForegroundColor White
    }
}

# Main deployment flow
try {
    Write-Status "=== Samadhan Deployment Started ==="
    
    # Create backup if requested
    Backup-Database
    
    # Build images
    Build-Images
    
    # Deploy services
    Deploy-Services
    
    # Wait for services
    Wait-ForServices
    
    # Run migrations
    Run-Migrations
    
    # Cleanup
    Invoke-Cleanup
    
    # Show status
    Show-Status
    
    Write-Success "=== Deployment completed successfully! ==="
    
    if ($Environment -eq "production") {
        Write-Warning "IMPORTANT: Make sure to:"
        Write-Warning "1. Update DNS records to point to your server"
        Write-Warning "2. Configure SSL certificates for HTTPS"
        Write-Warning "3. Set up regular database backups"
        Write-Warning "4. Monitor application logs and metrics"
    }
} catch {
    Write-Error "Deployment failed: $($_.Exception.Message)"
    exit 1
}