# समाधान (Samadhan) - Civic Issue Management Portal

A comprehensive civic issue management system for Indian government administrations. This admin portal allows government officials to manage civic complaints, track citizen issues, and coordinate resolution efforts across departments.

## 🎯 Features

### Dashboard
- Real-time civic issue statistics and metrics
- Issue trends and category-wise analysis
- Department performance monitoring
- Critical issue alerts and notifications
- Quick action buttons for common tasks

### Issue Management
- Comprehensive issue tracking system
- Category-based organization (Roads, Water Supply, Electricity, etc.)
- Priority levels (Critical, High, Medium, Low)
- Status workflow (Submitted → Acknowledged → In Progress → Resolved)
- Geographic location tracking with coordinates
- Attachment support for photos and documents
- Department and officer assignment
- Cost estimation and approval workflow

### Citizen Management
- Indian citizen profile management
- Aadhar number integration
- Complete address with Indian states and PIN codes
- Citizen verification system
- Emergency contact information
- Hindi and English name support

### Department Management
- Government department profiles and hierarchies
- Head officer and staff management
- Service category mapping
- Working hours and SLA configuration
- Budget allocation and utilization tracking
- Performance metrics and ratings

### Geographic Integration
- Map-based issue visualization
- Location coordinates for precise tracking
- Ward and zone-based organization
- Google Maps integration for navigation

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd samadhan-mvp/admin-portal
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) to view the application

## 🏗️ Available Scripts

### `npm start`
Runs the app in development mode on [http://localhost:3000](http://localhost:3000)

### `npm test`
Launches the test runner in interactive watch mode

### `npm run build`
Builds the app for production to the `build` folder

### `npm run eject`
Ejects the app from Create React App (one-way operation)

## 📁 Project Structure

```
src/
├── components/
│   ├── layout/
│   │   └── AdminLayout.tsx     # Main layout with sidebar and header
│   └── ui/
│       ├── DataTable.tsx       # Reusable data table component
│       ├── Skeleton.tsx        # Loading skeleton components
│       └── Toast.tsx           # Toast notification system
├── pages/
│   ├── auth/
│   │   └── LoginPage.tsx       # Authentication page
│   ├── citizens/
│   │   └── CitizenManagement.tsx # Citizen management interface
│   ├── dashboard/
│   │   └── CivicDashboard.tsx  # Main dashboard with analytics
│   ├── departments/
│   │   └── DepartmentManagement.tsx # Department management
│   ├── issues/
│   │   └── IssueManagement.tsx # Issue tracking and management
│   ├── map/
│   │   ├── MapPage.tsx         # Geographic issue visualization
│   │   └── MapView.tsx         # Map component
│   ├── reports/
│   │   └── ReportsPage.tsx     # Reporting and analytics
│   └── users/
│       └── UserManagement.tsx  # Admin user management
├── services/
│   ├── api.ts                  # API service layer
│   └── auth.ts                 # Authentication service
├── types/
│   ├── api.ts                  # API type definitions
│   └── civic.ts                # Civic domain type definitions
└── App.tsx                     # Main application component
```

## 🎨 Technology Stack

- **Frontend Framework**: React 19 with TypeScript
- **UI Library**: Ant Design 5.x
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router v7
- **Charts**: Recharts
- **Maps**: React Leaflet
- **Date Handling**: Day.js
- **HTTP Client**: Axios
- **File Operations**: File-saver

## 🌐 Localization

- Bilingual support (Hindi/English)
- Indian government context and terminology
- Regional address formats and validation
- Currency formatting in Indian Rupees
- Date formats following Indian standards

## 🔐 Authentication

- JWT-based authentication system
- Role-based access control
- Protected routes for admin features
- Session management with token validation

## 🗺️ Geographic Features

- Interactive maps with issue plotting
- Ward and zone-based issue categorization
- Coordinate-based precise location tracking
- Integration with Indian postal code system

## 📊 Analytics and Reporting

- Real-time dashboard metrics
- Issue trend analysis
- Department performance tracking
- Citizen satisfaction monitoring
- Export functionality for reports

## 🛠️ Development Guidelines

- Follow TypeScript strict mode
- Use Ant Design components consistently
- Implement proper error handling
- Write comprehensive type definitions
- Follow React best practices and hooks patterns

## 📝 Contributing

1. Follow the existing code structure and naming conventions
2. Add proper TypeScript types for new features
3. Update documentation for new components
4. Test thoroughly before submitting changes

## 📄 License

This project is developed for government use and follows applicable open source guidelines.
