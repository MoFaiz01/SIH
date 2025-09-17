# Run Samadhan Natively on Windows (No Docker Required)
# This script sets up and runs the backend directly on Windows

param(
    [switch]$Setup,
    [switch]$Run,
    [switch]$Help
)

function Write-Status($Message) {
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success($Message) {
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning($Message) {
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error($Message) {
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

if ($Help) {
    Write-Host @"
Samadhan Native Windows Runner

This script runs the Samadhan backend directly on Windows without Docker.
Perfect for development when Docker Desktop has issues.

Usage:
    .\scripts\run-native-windows.ps1 -Setup    # First time setup
    .\scripts\run-native-windows.ps1 -Run      # Run the application

What you need:
    - Python 3.9+ (https://python.org)
    - PostgreSQL (optional, uses SQLite by default)
    - Node.js (for mobile app)

Access points after running:
    - Backend API: http://localhost:8000
    - API Docs: http://localhost:8000/docs
    - Admin: http://localhost:8000/admin
"@
    exit 0
}

$ProjectRoot = Split-Path $PSScriptRoot -Parent

Write-Host "🚀 Samadhan Native Windows Runner" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green

if ($Setup) {
    Write-Status "Setting up Samadhan for native Windows development..."
    
    # Check Python
    Write-Status "Checking Python installation..."
    try {
        $pythonVersion = python --version 2>$null
        Write-Success "Found: $pythonVersion"
    } catch {
        Write-Error "Python not found! Please install Python 3.9+ from https://python.org"
        exit 1
    }
    
    # Navigate to backend
    Set-Location "$ProjectRoot\backend"
    
    # Create virtual environment
    Write-Status "Creating Python virtual environment..."
    if (!(Test-Path "venv")) {
        python -m venv venv
        Write-Success "Virtual environment created"
    } else {
        Write-Success "Virtual environment already exists"
    }
    
    # Activate virtual environment
    Write-Status "Activating virtual environment..."
    & ".\venv\Scripts\Activate.ps1"
    
    # Install dependencies
    Write-Status "Installing Python dependencies..."
    pip install --upgrade pip
    pip install -r ..\requirements.txt
    
    # Create SQLite database configuration
    Write-Status "Creating development configuration..."
    $envContent = @"
# Samadhan Native Windows Configuration
APP_NAME=Samadhan
APP_VERSION=1.0.0
APP_ENVIRONMENT=development
DEBUG=true
SECRET_KEY=dev-secret-key-for-windows-development
ALLOWED_HOSTS=localhost,127.0.0.1,0.0.0.0

# SQLite Database (no PostgreSQL needed)
DATABASE_URL=sqlite:///./samadhan_dev.db

# Disable services that require external dependencies
REDIS_URL=memory://
CELERY_BROKER_URL=memory://
CELERY_RESULT_BACKEND=memory://

# File storage (local filesystem)
MEDIA_ROOT=../uploads
STATIC_ROOT=../static

# Email (console for development)
EMAIL_BACKEND=console

# CORS for development
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# Features
ENABLE_REGISTRATION=true
ENABLE_API_DOCS=true
ENABLE_ADMIN_PANEL=true
"@
    
    Set-Content -Path ".env" -Value $envContent
    Write-Success "Configuration created (.env file)"
    
    # Create uploads directory
    if (!(Test-Path "../uploads")) {
        New-Item -ItemType Directory -Path "../uploads" -Force | Out-Null
        Write-Success "Uploads directory created"
    }
    
    Write-Host ""
    Write-Success "🎉 Setup completed!"
    Write-Status "Next step: Run the application with:"
    Write-Host "  .\scripts\run-native-windows.ps1 -Run" -ForegroundColor Cyan
    
} elseif ($Run) {
    Write-Status "Starting Samadhan backend..."
    
    # Check if setup was done
    if (!(Test-Path "$ProjectRoot\backend\venv")) {
        Write-Error "Setup not complete! Run first:"
        Write-Host "  .\scripts\run-native-windows.ps1 -Setup" -ForegroundColor Yellow
        exit 1
    }
    
    # Navigate to backend
    Set-Location "$ProjectRoot\backend"
    
    # Activate virtual environment
    & ".\venv\Scripts\Activate.ps1"
    
    # Start the development server
    Write-Status "Starting FastAPI development server..."
    Write-Host ""
    Write-Success "🌟 Samadhan is starting up!"
    Write-Host "Access points:" -ForegroundColor Cyan
    Write-Host "  • Main API: http://localhost:8000" -ForegroundColor White
    Write-Host "  • API Docs: http://localhost:8000/docs" -ForegroundColor White
    Write-Host "  • Admin: http://localhost:8000/admin" -ForegroundColor White
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    Write-Host ""
    
    # Run the server
    try {
        uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
    } catch {
        Write-Error "Failed to start server. Make sure dependencies are installed."
        Write-Warning "Try running setup first: .\scripts\run-native-windows.ps1 -Setup"
    }
    
} else {
    Write-Warning "Please specify an action:"
    Write-Host "  .\scripts\run-native-windows.ps1 -Setup    # First time setup"
    Write-Host "  .\scripts\run-native-windows.ps1 -Run      # Run application"
    Write-Host "  .\scripts\run-native-windows.ps1 -Help     # Show help"
}