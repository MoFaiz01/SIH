# Samadhan Backend Startup Script
Write-Host "ðŸš€ Starting Samadhan Backend..." -ForegroundColor Green

# Navigate to backend directory
Set-Location -Path "C:\Users\HP\samadhan-mvp\backend"

# Activate virtual environment
& ".\venv\Scripts\Activate.ps1"

# Start the backend server
Write-Host "ðŸ“Š Backend will be available at:" -ForegroundColor Cyan
Write-Host "   ðŸ”— Local: http:///docs" -ForegroundColor Yellow
Write-Host "   ðŸ”— Network: http:///docs" -ForegroundColor Yellow
Write-Host "   ðŸ”— Admin Portal: http:///admin" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Red
Write-Host ""

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

