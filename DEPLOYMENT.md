# Samadhan Deployment Guide

This document provides comprehensive instructions for deploying the Samadhan application using the included Docker infrastructure.

## 🏗️ Architecture Overview

The deployment infrastructure includes:

- **Multi-stage Docker build** for optimized production images
- **Docker Compose** configurations for different environments
- **Nginx reverse proxy** with load balancing and caching
- **PostgreSQL with PostGIS** for spatial data
- **Redis** for caching and session management
- **MinIO** for object storage (S3-compatible)
- **Celery** for background task processing
- **Monitoring stack** (Prometheus, Grafana, Loki)
- **Automated CI/CD** with GitHub Actions

## 📁 Project Structure

```
samadhan-mvp/
├── docker-compose.yml              # Development environment
├── docker-compose.production.yml   # Production environment
├── Dockerfile                      # Multi-stage application build
├── env/
│   ├── .env.template              # Environment variables template
│   ├── .env.development           # Development configuration
│   └── .env.production            # Production configuration
├── nginx/
│   ├── nginx.conf                 # Main Nginx configuration
│   └── conf.d/
│       └── default.conf           # Server-specific configuration
├── scripts/
│   ├── deploy.sh                  # Deployment automation script
│   └── maintenance.sh             # Maintenance and management script
├── .github/
│   └── workflows/
│       └── deploy.yml             # CI/CD pipeline
└── DEPLOYMENT.md                  # This file
```

## 🚀 Quick Start

### Prerequisites

1. **Docker & Docker Compose**
   ```bash
   # Install Docker
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   
   # Install Docker Compose
   sudo apt-get install docker-compose-plugin
   ```

2. **Git** (for cloning the repository)
3. **Make** (optional, for using Makefile commands)

### Development Deployment

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd samadhan-mvp
   ```

2. **Set up environment:**
   ```bash
   cp env/.env.template env/.env.development
   # Edit env/.env.development with your configurations
   ```

3. **Deploy development environment:**
   ```bash
   ./scripts/deploy.sh -e development
   ```

4. **Access the application:**
   - Main application: http://localhost:8000
   - Admin panel: http://localhost:8000/admin
   - API documentation: http://localhost:8000/docs
   - PgAdmin: http://localhost:5050
   - Grafana: http://localhost:3000
   - Prometheus: http://localhost:9090

### Production Deployment

1. **Prepare production environment:**
   ```bash
   cp env/.env.template env/.env.production
   # Edit env/.env.production with secure production values
   ```

2. **Deploy production environment:**
   ```bash
   ./scripts/deploy.sh -e production -b
   ```

3. **Configure SSL (recommended):**
   - Set up Let's Encrypt or upload your SSL certificates
   - Uncomment HTTPS configuration in `nginx/conf.d/default.conf`
   - Update environment variables for HTTPS

## ⚙️ Configuration

### Environment Variables

Key environment variables to configure:

#### Application Settings
```bash
APP_ENVIRONMENT=production
DEBUG=false
SECRET_KEY=your-super-secret-key-here
ALLOWED_HOSTS=yourdomain.com,api.yourdomain.com
```

#### Database Configuration
```bash
DB_HOST=postgres
DB_NAME=samadhan_prod
DB_USER=samadhan_user
DB_PASSWORD=your-secure-password
```

#### Security Settings
```bash
CORS_ORIGINS=https://yourdomain.com
SECURE_SSL_REDIRECT=true
SESSION_COOKIE_SECURE=true
```

### Scaling Configuration

Modify `docker-compose.production.yml` to scale services:

```yaml
services:
  backend:
    deploy:
      replicas: 3  # Scale backend instances
  
  celery-worker:
    deploy:
      replicas: 2  # Scale worker instances
```

## 🛠️ Maintenance

### Using Maintenance Scripts

The `scripts/maintenance.sh` script provides common maintenance tasks:

```bash
# Database backup
./scripts/maintenance.sh backup -e production

# View logs
./scripts/maintenance.sh logs -f -s backend

# Restart services
./scripts/maintenance.sh restart -s nginx

# Open database shell
./scripts/maintenance.sh db-shell -e production

# Scale services
./scripts/maintenance.sh scale backend=3

# System cleanup
./scripts/maintenance.sh cleanup
```

### Manual Operations

#### Database Backup/Restore
```bash
# Create backup
docker-compose exec postgres pg_dump -U samadhan_user samadhan_prod > backup.sql

# Restore from backup
docker-compose exec -T postgres psql -U samadhan_user -d samadhan_prod < backup.sql
```

#### View Container Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
```

#### Execute Commands in Containers
```bash
# Backend shell
docker-compose exec backend bash

# Run Django management commands
docker-compose exec backend python manage.py migrate
```

## 📊 Monitoring

### Built-in Monitoring Stack

The deployment includes a comprehensive monitoring solution:

- **Prometheus**: Metrics collection (http://localhost:9090)
- **Grafana**: Metrics visualization (http://localhost:3000)
- **Loki**: Log aggregation
- **Promtail**: Log collection agent

### Key Metrics to Monitor

1. **Application Performance**
   - Response time
   - Request rate
   - Error rate
   - Database query performance

2. **Infrastructure Health**
   - CPU and memory usage
   - Disk space
   - Network I/O
   - Container health

3. **Business Metrics**
   - Active users
   - Report submissions
   - System utilization

### Alerting

Configure alerts in Grafana for:
- High error rates
- Database connection issues
- Low disk space
- Service downtime

## 🔐 Security

### Security Hardening Checklist

- [ ] Change all default passwords
- [ ] Use strong, unique secret keys
- [ ] Enable HTTPS with proper certificates
- [ ] Configure firewall rules
- [ ] Enable Docker security features
- [ ] Set up regular security updates
- [ ] Configure log monitoring
- [ ] Implement backup encryption

### Network Security

```bash
# Firewall configuration (example)
ufw allow 22/tcp      # SSH
ufw allow 80/tcp      # HTTP
ufw allow 443/tcp     # HTTPS
ufw deny 5432/tcp     # Block external DB access
ufw --force enable
```

### SSL/TLS Configuration

1. **Using Let's Encrypt:**
   ```bash
   # Install Certbot
   sudo apt-get install certbot python3-certbot-nginx
   
   # Obtain certificate
   sudo certbot --nginx -d yourdomain.com
   ```

2. **Using Custom Certificates:**
   - Place certificates in `nginx/ssl/`
   - Update `nginx/conf.d/default.conf`
   - Restart Nginx service

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

The included CI/CD pipeline provides:

1. **Automated Testing**
   - Unit tests
   - Integration tests
   - Security scanning
   - Code quality checks

2. **Build and Push**
   - Multi-architecture Docker images
   - Container registry integration
   - Automated versioning

3. **Deployment**
   - Staging deployment on `develop` branch
   - Production deployment on releases
   - Automated rollbacks on failure

### Setting Up CI/CD

1. **Configure repository secrets:**
   ```
   PRODUCTION_HOST=your-server-ip
   PRODUCTION_USER=deploy-user
   PRODUCTION_SSH_KEY=your-private-key
   SLACK_WEBHOOK_URL=your-slack-webhook
   ```

2. **Set up deployment server:**
   ```bash
   # Create deployment user
   sudo useradd -m -s /bin/bash deploy
   sudo usermod -aG docker deploy
   
   # Set up SSH key access
   sudo -u deploy mkdir -p /home/deploy/.ssh
   sudo -u deploy touch /home/deploy/.ssh/authorized_keys
   ```

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Errors**
   ```bash
   # Check database status
   docker-compose ps postgres
   
   # View database logs
   docker-compose logs postgres
   
   # Test connection
   docker-compose exec postgres pg_isready -U samadhan_user
   ```

2. **Application Won't Start**
   ```bash
   # Check all service status
   docker-compose ps
   
   # View application logs
   docker-compose logs backend
   
   # Check environment variables
   docker-compose config
   ```

3. **Performance Issues**
   ```bash
   # Check resource usage
   docker stats
   
   # Monitor database performance
   docker-compose exec postgres pg_stat_activity
   
   # Check disk space
   df -h
   ```

### Recovery Procedures

1. **Service Recovery**
   ```bash
   # Restart failed service
   docker-compose restart backend
   
   # Full system restart
   docker-compose down && docker-compose up -d
   ```

2. **Database Recovery**
   ```bash
   # Restore from latest backup
   ./scripts/maintenance.sh restore backups/latest.sql -e production
   ```

3. **Rollback Deployment**
   ```bash
   # Revert to previous version
   git checkout previous-tag
   ./scripts/deploy.sh -e production -b -s
   ```

## 📞 Support

### Getting Help

1. **Check logs first:**
   ```bash
   ./scripts/maintenance.sh logs -f
   ```

2. **Review monitoring dashboards** in Grafana

3. **Check system resources:**
   ```bash
   ./scripts/maintenance.sh status
   ```

### Maintenance Windows

Plan regular maintenance windows for:
- Database backups and cleanup
- Security updates
- Performance optimization
- Log rotation

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Nginx Configuration Guide](https://nginx.org/en/docs/)
- [PostgreSQL Administration](https://www.postgresql.org/docs/)
- [Prometheus Monitoring](https://prometheus.io/docs/)
- [Let's Encrypt SSL](https://letsencrypt.org/docs/)

## 🤝 Contributing

When contributing to the deployment infrastructure:

1. Test changes in development environment first
2. Update documentation for any configuration changes
3. Follow security best practices
4. Test backup and recovery procedures

---

For questions or issues with deployment, please create an issue in the repository or contact the development team.