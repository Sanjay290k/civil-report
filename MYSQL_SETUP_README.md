# MySQL Database Integration Setup Guide

## Overview
This guide explains how to set up the MySQL database integration for the Civic Issue Reporting App, replacing the previous Supabase integration with department-specific admin features.

## Prerequisites
- Node.js (v16 or higher)
- MySQL Server (v5.7 or higher)
- npm or yarn package manager

## Installation Steps

### 1. Install Dependencies
The required MySQL dependencies have already been installed:
```bash
npm install mysql2 dotenv
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory based on `.env.example`:

```env
# MySQL Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=civic_reporting

# Application Configuration
NODE_ENV=development
PORT=3000
```

### 3. Set Up MySQL Database
Run the database setup script:

```bash
npm run db:setup
```

This will:
- Create the `civic_reporting` database
- Create all necessary tables with proper relationships
- Insert default departments (including GCC and CCMC specific ones)
- Create default admin users
- Set up stored procedures for automatic archival

### 4. Test Database Connection
Test the database connection:

```bash
npm run db:test
```

## Database Schema Overview

### Tables Created:
- **`users`** - User accounts with department-specific roles
- **`departments`** - Department definitions with categories and contact info
- **`issues`** - Main issues table with archival support
- **`issue_assignments`** - Assignment tracking and history
- **`archived_issues`** - Automatically archived issues older than 1 week

### Default Users Created:
- **Super Admins**: `admin@gcc.gov`, `admin@ccmc.gov`
- **Department Admins**: `[department]@[gcc/ccmc].gov` (e.g., `publicworks@gcc.gov`)

### Departments Included:
- **GCC Departments**: Public Works, Sanitation, Traffic & Transportation, Utilities, Building & Safety, Parks & Recreation
- **CCMC Departments**: Health Services, Emergency Management
- **GCC Administration**: Administrative, policy, governance

## Features Implemented

### ✅ Phase 1: MySQL Database Setup (Completed)
- [x] MySQL connection client with connection pooling
- [x] Comprehensive database schema
- [x] Department-specific user roles
- [x] Issue archival system foundation
- [x] Assignment tracking system

### 🔄 Phase 2: Department-Specific Authentication (Next)
- [ ] Enhanced authentication system
- [ ] Role-based access control
- [ ] Department-specific login flows

### 📊 Phase 3: Department Dashboards (Upcoming)
- [ ] Department-specific admin interfaces
- [ ] Filtered issue views by department
- [ ] Department performance analytics

## Usage Examples

### Basic Database Operations
```typescript
import DatabaseClient from './src/utils/mysql/client';

// Create a new issue
const newIssue = await DatabaseClient.createIssue({
  title: "Pothole on Main Street",
  description: "Large pothole causing safety hazard",
  category: "pothole",
  urgency: "high",
  status: "submitted",
  location: "123 Main Street",
  coordinates: { lat: 40.7128, lng: -74.0060 },
  submittedAt: new Date().toISOString(),
  reportId: `RPT-${Date.now()}`
});

// Get issues by department
const departmentIssues = await DatabaseClient.getIssues({
  department: 'public-works',
  status: 'in-progress'
});

// Archive old issues
const archivedCount = await DatabaseClient.archiveOldIssues();
```

### User Authentication
```typescript
// Get user by email
const user = await DatabaseClient.getUserByEmail('admin@gcc.gov');

// Create new department admin
const newAdmin = await DatabaseClient.createUser({
  email: 'traffic@gcc.gov',
  name: 'Traffic Department Admin',
  role: 'department_admin',
  departmentId: 'traffic-transportation'
});
```

## Troubleshooting

### Common Issues:

1. **Connection Failed**
   - Check MySQL server is running
   - Verify credentials in `.env` file
   - Ensure user has database creation privileges

2. **Permission Denied**
   - Grant necessary privileges to MySQL user:
   ```sql
   GRANT ALL PRIVILEGES ON civic_reporting.* TO 'your_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. **Port Already in Use**
   - Change PORT in `.env` file
   - Kill existing process using the port

### Manual Database Setup:
If the automated setup fails, you can manually create the database:

1. Create database: `CREATE DATABASE civic_reporting;`
2. Run the SQL commands from `src/utils/mysql/schema.sql`
3. Update your `.env` file with correct credentials

## Next Steps
1. Complete department-specific authentication system
2. Create department-specific admin dashboards
3. Implement issue archival automation
4. Add enhanced routing for GCC vs CCMC departments
5. Update all components to use MySQL instead of Supabase

## Support
For issues or questions about the MySQL integration, check:
- Database connection logs in the console
- MySQL error logs
- The troubleshooting section above

---
*This setup provides a solid foundation for the department-specific admin features and automated routing system.*
