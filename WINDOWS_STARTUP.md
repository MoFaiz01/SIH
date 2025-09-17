# 🚀 Samadhan Windows Startup Guide

## Prerequisites Check ✅

1. **Docker Desktop Status**: Check your system tray for Docker icon
   - ⚫ Gray = Starting up
   - 🟢 Green = Ready to use
   - ❌ Red = Error (restart Docker Desktop)

2. **Verify Docker is Ready**:
   ```powershell
   docker --version
   docker-compose --version
   ```

## Quick Start Commands 🔥

### Option 1: Use Our PowerShell Script (Recommended)
```powershell
# Full deployment with health checks
.\scripts\deploy.ps1 -Environment development

# Quick deployment (faster, skips some checks)
.\scripts\deploy.ps1 -Environment development -Quick
```

### Option 2: Manual Docker Compose
```powershell
# Start all services
docker-compose --env-file env\.env.development up -d

# Check status
docker-compose --env-file env\.env.development ps

# View logs
docker-compose --env-file env\.env.development logs -f

# Stop services
docker-compose --env-file env\.env.development down
```

## Access Points 🌐

Once running, access these URLs in your browser:

| Service | URL | Credentials |
|---------|-----|-------------|
| **Main Application** | http://localhost:8000 | - |
| **API Documentation** | http://localhost:8000/docs | - |
| **Admin Panel** | http://localhost:8000/admin | Create via API |
| **PgAdmin (Database)** | http://localhost:5050 | admin@admin.com / admin |
| **MinIO Console** | http://localhost:9001 | devminioadmin / devminioadmin123 |
| **Grafana Monitoring** | http://localhost:3000 | admin / admin |
| **Prometheus Metrics** | http://localhost:9090 | - |

## Troubleshooting 🔧

### Docker Issues
```powershell
# Restart Docker Desktop
Get-Process "Docker Desktop" | Stop-Process -Force
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"

# Wait 2-3 minutes, then test
docker ps
```

### Port Conflicts
```powershell
# Check what's using port 8000
netstat -ano | findstr :8000

# Kill process if needed (replace PID)
taskkill /PID <PID> /F
```

### View Service Logs
```powershell
# All services
docker-compose --env-file env\.env.development logs

# Specific service
docker-compose --env-file env\.env.development logs backend
docker-compose --env-file env\.env.development logs postgres
```

### Reset Everything
```powershell
# Stop all services
docker-compose --env-file env\.env.development down

# Remove all containers and volumes
docker-compose --env-file env\.env.development down -v

# Clean up Docker
docker system prune -f

# Start fresh
.\scripts\deploy.ps1 -Environment development
```

## Development Workflow 💻

### Making Changes
1. **Backend Changes**: Services auto-reload in development mode
2. **Database Changes**: Run migrations manually:
   ```powershell
   docker-compose --env-file env\.env.development exec backend python -m alembic upgrade head
   ```

### Useful Commands
```powershell
# Enter backend container
docker-compose --env-file env\.env.development exec backend bash

# Database shell
docker-compose --env-file env\.env.development exec postgres psql -U samadhan_user -d samadhan_dev

# Redis CLI
docker-compose --env-file env\.env.development exec redis redis-cli
```

## First Time Setup 🎯

1. **Start Services**:
   ```powershell
   .\scripts\deploy.ps1 -Environment development
   ```

2. **Create Admin User** (via API docs at http://localhost:8000/docs):
   - Go to POST /auth/register
   - Create your admin account
   - Use it to access admin panel

3. **Test the API**:
   - Visit http://localhost:8000/docs
   - Try the health check endpoint
   - Create test reports

## Performance Tips ⚡

1. **Allocate More Memory to Docker**:
   - Docker Desktop → Settings → Resources
   - Increase Memory to 4GB+ if available

2. **Use Quick Mode for Development**:
   ```powershell
   .\scripts\deploy.ps1 -Environment development -Quick
   ```

3. **Skip Unnecessary Services**:
   ```powershell
   # Start only essential services
   docker-compose --env-file env\.env.development up -d postgres redis backend nginx
   ```

## Next Steps 📚

1. **Explore the API**: Visit http://localhost:8000/docs
2. **Check Monitoring**: Visit http://localhost:3000 (Grafana)
3. **View Database**: Visit http://localhost:5050 (PgAdmin)
4. **Read Documentation**: Check the `docs/` folder
5. **Mobile App**: Explore `mobile-app/` folder

## Need Help? 🆘

- Check service status: `docker-compose ps`
- View all logs: `docker-compose logs`
- Restart specific service: `docker-compose restart backend`
- Join our community for support

Happy coding! 🎉