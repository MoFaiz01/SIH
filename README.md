# Lok Drishti - Civic Issue Reporting Platform

A comprehensive platform for citizens to report civic issues and for authorities to manage and resolve them efficiently.

## Architecture Overview

- **Backend**: FastAPI (Python) with PostgreSQL database
- **Mobile App**: React Native (Cross-platform)
- **Admin Portal**: Web interface using FastAPI + Jinja2
- **File Storage**: Local filesystem (configurable to MinIO/S3)
- **Notifications**: Email notifications for status updates

## Project Structure

```
lok-drishti/
├── backend/                    # FastAPI backend application
│   ├── app/                   # Main application code
│   ├── alembic/               # Database migrations
│   ├── requirements.txt       # Python dependencies
│   └── Dockerfile             # Backend container config
├── mobile-app/               # React Native mobile application
│   ├── src/                  # Source code
│   ├── package.json          # Node.js dependencies
│   └── android/              # Android-specific files
├── uploads/                  # File storage directory
├── docs/                     # Documentation
└── docker-compose.yml        # Multi-container orchestration
```

## Features

### Mobile App (Citizen Side)
- ✅ User registration/login with email + OTP
- ✅ Create reports with photo upload, GPS location, and description
- ✅ View submitted reports with status tracking
- ✅ Push notifications for status updates

### Backend API
- ✅ JWT-based authentication
- ✅ Report CRUD operations
- ✅ File upload handling
- ✅ Location-based data storage
- ✅ Automatic department assignment

### Admin Portal
- ✅ Staff authentication
- ✅ Report management with table and map views
- ✅ Status update functionality
- ✅ Basic analytics dashboard

### Notifications
- ✅ Email notifications for status changes
- ✅ Real-time updates via WebSocket (optional)

## Quick Start

1. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   venv\Scripts\activate  # Windows
   pip install -r requirements.txt
   ```

2. **Database Setup**
   ```bash
   # Install PostgreSQL and create database
   alembic upgrade head
   ```

3. **Mobile App Setup**
   ```bash
   cd mobile-app
   npm install
   npx react-native run-android  # or run-ios
   ```

4. **Using Docker (Recommended)**
   ```bash
   docker-compose up --build
   ```

## Environment Configuration

Copy `.env.example` to `.env` and configure:
- Database connection
- JWT secret
- Email service credentials
- File storage settings

## API Documentation

Once running, visit:
- API Docs: http://localhost:8000/docs
- Admin Portal: http://localhost:8000/admin

## Contributing

Please read our contributing guidelines in `docs/CONTRIBUTING.md`
