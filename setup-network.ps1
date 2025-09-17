# Samadhan Network Auto-Configuration Script
Write-Host "🌐 Auto-detecting network configuration..." -ForegroundColor Green

# Get the active network IP address (exclude virtual adapters)
$networkIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {
    ($_.InterfaceAlias -like "*Wi-Fi*" -or $_.InterfaceAlias -like "*Ethernet*" -or $_.InterfaceAlias -like "*Local Area Connection*") -and
    $_.IPAddress -notlike "127.*" -and 
    $_.IPAddress -notlike "169.254.*" -and 
    $_.IPAddress -notlike "192.168.56.*" -and
    $_.IPAddress -notlike "10.0.75.*" -and
    $_.InterfaceAlias -notlike "*VMware*" -and
    $_.InterfaceAlias -notlike "*VirtualBox*" -and
    $_.InterfaceAlias -notlike "*Hyper-V*"
} | Sort-Object InterfaceAlias | Select-Object -First 1).IPAddress

if ($networkIP) {
    Write-Host "✅ Detected Network IP: $networkIP" -ForegroundColor Yellow
    
    # Update mobile app API configuration
    $apiFile = "C:\Users\HP\samadhan-mvp\mobile-app\src\services\api.ts"
    if (Test-Path $apiFile) {
        $content = Get-Content $apiFile -Raw
        $content = $content -replace "const API_BASE_URL = 'http://.*?:8000';", "const API_BASE_URL = 'http://$networkIP:8000';"
        Set-Content $apiFile $content -Encoding UTF8
        Write-Host "✅ Updated mobile app API configuration" -ForegroundColor Green
    }
    
    # Update backend startup script
    $backendScript = "C:\Users\HP\samadhan-mvp\start-backend.ps1"
    if (Test-Path $backendScript) {
        $content = Get-Content $backendScript -Raw
        $content = $content -replace "http://.*?:8000", "http://$networkIP:8000"
        Set-Content $backendScript $content -Encoding UTF8
        Write-Host "✅ Updated backend script configuration" -ForegroundColor Green
    }
    
    Write-Host ""
    Write-Host "🎯 Updated Network Configuration:" -ForegroundColor Cyan
    Write-Host "   📱 Mobile App API: http://$networkIP:8000" -ForegroundColor White
    Write-Host "   🖥️  Admin Portal: http://$networkIP:8000/admin" -ForegroundColor White
    Write-Host "   📊 API Docs: http://$networkIP:8000/docs" -ForegroundColor White
    Write-Host ""
    Write-Host "✅ Ready to start servers!" -ForegroundColor Green
    
} else {
    Write-Host "❌ Could not detect network IP address" -ForegroundColor Red
    Write-Host "Please check your network connection" -ForegroundColor Yellow
}
