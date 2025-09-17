# 🔧 Docker Desktop Troubleshooting Guide for Windows

## Current Issue
Docker Desktop is installed but the daemon is not starting properly. This is a common issue on Windows systems.

## 🚨 Quick Fixes to Try (In Order)

### 1. Manual Docker Desktop Restart
```powershell
# Open Task Manager (Ctrl+Shift+Esc)
# End all Docker processes
# Restart Docker Desktop from Start Menu
```

### 2. Check Windows Features
```powershell
# Open PowerShell as Administrator
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V-All
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux
Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform

# Restart computer after enabling features
```

### 3. WSL2 Backend Issues
```powershell
# Update WSL2
wsl --update
wsl --set-default-version 2

# Install Ubuntu (if needed)
wsl --install -d Ubuntu
```

### 4. Reset Docker Desktop
```powershell
# From PowerShell (Run as Administrator)
& "C:\Program Files\Docker\Docker\Docker Desktop.exe" --factory-reset
```

### 5. Resource Allocation
1. Right-click Docker Desktop icon in system tray
2. Go to Settings → Resources
3. Increase Memory to 4GB+ if available
4. Increase CPU to 2+ cores if available
5. Apply & Restart

## 🔍 Diagnostic Commands

### Check Docker Status
```powershell
# Service status
Get-Service -Name "*docker*"

# Process status  
Get-Process -Name "*docker*" -ErrorAction SilentlyContinue

# Test connection
docker version
docker ps
```

### Check System Requirements
```powershell
# Check Windows version (needs Windows 10 Pro/Enterprise/Education or Windows 11)
Get-ComputerInfo | Select WindowsProductName, WindowsVersion

# Check Hyper-V status
Get-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V-All

# Check WSL status
wsl --list --verbose
```

## 🛠️ Advanced Troubleshooting

### Reset Docker Data
```powershell
# WARNING: This will delete all containers, images, and volumes
# Stop Docker first
Get-Process -Name "*docker*" | Stop-Process -Force

# Delete Docker data
Remove-Item -Path "$env:APPDATA\Docker" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "$env:LOCALAPPDATA\Docker" -Recurse -Force -ErrorAction SilentlyContinue

# Restart Docker Desktop
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
```

### Check Event Logs
```powershell
# Check Windows Event Logs for Docker errors
Get-EventLog -LogName Application -Source Docker* -Newest 10 -ErrorAction SilentlyContinue
```

### Alternative: Use Docker Toolbox (Legacy)
If Docker Desktop continues to fail, consider Docker Toolbox as a fallback.

## 🔄 Alternative: Run Without Docker (Development Mode)

If Docker continues to have issues, you can run the backend directly:

### 1. Install Python Dependencies
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Setup Database (PostgreSQL)
```powershell
# Install PostgreSQL manually or use existing database
# Update connection string in .env file
```

### 3. Run Backend Directly
```powershell
cd backend
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## 🐳 Docker Desktop Alternatives

### 1. Docker CE (Community Edition)
- Download from Docker Hub
- Different installer, sometimes works better

### 2. Podman Desktop
- Open-source alternative to Docker Desktop
- Compatible with Docker commands

### 3. Rancher Desktop
- Alternative container runtime
- Kubernetes-focused but supports Docker

## 📞 When to Get Help

If none of these solutions work:

1. **Check Docker Desktop GitHub Issues**: Common problems are documented
2. **Docker Community Forum**: Active community support
3. **Windows Docker Support**: Official Docker support for Windows

## ✅ Success Indicators

You'll know Docker is working when:
```powershell
docker --version        # Shows version
docker ps              # Shows running containers (empty is fine)
docker run hello-world  # Downloads and runs test container
```

## 🚀 Once Docker is Working

When Docker is finally ready, run the Samadhan project:
```powershell
# Full deployment
.\scripts\deploy.ps1 -Environment development

# Or manual startup
docker-compose --env-file env\.env.development up -d
```

## 💡 Prevention Tips

1. **Regular Updates**: Keep Docker Desktop updated
2. **Windows Updates**: Keep Windows updated
3. **Resource Management**: Don't run too many containers simultaneously
4. **Clean Restarts**: Occasionally restart Docker Desktop
5. **Monitor Resources**: Watch CPU/Memory usage

---

**Remember**: Docker Desktop issues on Windows are common but usually solvable. Don't get discouraged! The Samadhan project is ready to run once Docker is working.