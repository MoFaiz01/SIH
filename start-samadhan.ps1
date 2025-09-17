# Complete Samadhan Startup Script
Write-Host "🚀 Starting Samadhan MVP..." -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan

# Step 1: Auto-detect and configure network
Write-Host "Step 1: Configuring Network..." -ForegroundColor Yellow
& "C:\Users\HP\samadhan-mvp\setup-network.ps1"

Write-Host ""
Write-Host "Step 2: Starting Backend Server..." -ForegroundColor Yellow

# Step 2: Start Backend
Start-Process powershell -ArgumentList "-Command", "& 'C:\Users\HP\samadhan-mvp\start-backend.ps1'" -WindowStyle Normal

# Wait for backend to start
Write-Host "⏳ Waiting for backend to initialize..." -ForegroundColor Gray
Start-Sleep -Seconds 5

# Get current IP for verification
$networkIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -like "*Wi-Fi*" -or $_.InterfaceAlias -like "*Ethernet*" -or $_.InterfaceAlias -like "*Local Area Connection*"} | Where-Object {$_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*"} | Select-Object -First 1).IPAddress

# Test backend connection
try {
    $response = Invoke-RestMethod -Uri "http://$networkIP:8000/" -Method Get -TimeoutSec 10
    Write-Host "✅ Backend is running successfully!" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Backend might still be starting..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Step 3: Starting Mobile App..." -ForegroundColor Yellow
Write-Host "📱 Navigate to mobile-app directory and run:" -ForegroundColor Cyan
Write-Host "   cd C:\Users\HP\samadhan-mvp\mobile-app" -ForegroundColor White
Write-Host "   npx expo start --lan" -ForegroundColor White

Write-Host ""
Write-Host "🎯 Access Points:" -ForegroundColor Cyan
Write-Host "   📊 API Documentation: http://$networkIP:8000/docs" -ForegroundColor White
Write-Host "   🖥️  Admin Portal: http://$networkIP:8000/admin" -ForegroundColor White
Write-Host "   📱 Mobile App: Scan QR code with Expo Go" -ForegroundColor White

Write-Host ""
Write-Host "🔑 Default Admin Login:" -ForegroundColor Cyan
Write-Host "   Email: admin@samadhan.com" -ForegroundColor White
Write-Host "   Password: admin123" -ForegroundColor White

Write-Host ""
Write-Host "✅ Setup Complete! Network IP auto-configured." -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
