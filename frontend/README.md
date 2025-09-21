# ISQL Frontend

React frontend for ISQL API - A MariaDB database management interface similar to phpMyAdmin.

## Features

- 🔐 **Authentication & Authorization** - JWT-based auth with role management
- 🗄️ **Database Management** - Create, delete, and manage MariaDB databases
- 📊 **Table Management** - View, edit, and manage table data with CRUD operations
- 👥 **User Management** - Manage MariaDB users and system user roles
- 📈 **Monitoring Dashboard** - Real-time server and database metrics
- 💾 **Backup Management** - Create, restore, and manage database backups
- 🔧 **Server Administration** - Server configuration and maintenance tools
- 💻 **SQL Query Interface** - Execute SQL queries with syntax highlighting
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile devices

## Tech Stack

- **React 18** - Modern React with hooks
- **React Router** - Client-side routing
- **React Query** - Server state management
- **React Hook Form** - Form handling
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icons
- **Recharts** - Data visualization
- **React Hot Toast** - Toast notifications

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn
- ISQL API server running on port 3000

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`:
```env
REACT_APP_API_URL=http://localhost:3000
```

4. Start the development server:
```bash
npm start
```

The app will be available at `http://localhost:3001`.

### Building for Production

```bash
npm run build
```

This creates a `build` folder with optimized production files.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.js       # Main layout with sidebar
│   └── LoadingSpinner.js
├── hooks/              # Custom React hooks
│   └── useAuth.js      # Authentication hook
├── pages/              # Page components
│   ├── Dashboard.js    # Main dashboard
│   ├── Databases.js    # Database management
│   ├── DatabaseDetail.js
│   ├── Tables.js       # Table listing
│   ├── TableData.js    # Table data management
│   ├── Users.js        # User management
│   ├── Monitoring.js   # Monitoring dashboard
│   ├── Backups.js      # Backup management
│   ├── ServerAdmin.js  # Server administration
│   ├── SQLQuery.js     # SQL query interface
│   └── Login.js        # Authentication
├── services/           # API services
│   └── api.js          # API client and endpoints
├── App.js              # Main app component
├── index.js            # App entry point
└── index.css           # Global styles
```

## Features Overview

### Dashboard
- Server status and metrics
- Quick access to all features
- Recent activity overview

### Database Management
- Create and delete databases
- View database information
- Manage database settings

### Table Management
- View table structure
- CRUD operations on table data
- Advanced filtering and sorting
- Pagination support

### User Management
- MariaDB user management
- System user role management
- Permission management

### Monitoring
- Real-time server metrics
- Database performance monitoring
- Slow query analysis
- Connection monitoring

### Backup Management
- Create database backups
- Restore from backups
- Backup history and management

### Server Administration
- Server configuration
- Table optimization
- Log management
- Engine and collation information

### SQL Query Interface
- SQL query execution
- Query history
- Result export
- Syntax highlighting

## API Integration

The frontend communicates with the ISQL API through the following services:

- **Authentication API** - Login, registration, user management
- **Database API** - Database CRUD operations
- **Table API** - Table data management
- **User API** - User and role management
- **Monitoring API** - Server and database metrics
- **Backup API** - Backup and restore operations
- **Server API** - Server administration

## Authentication

The app uses JWT tokens for authentication:

1. User logs in with email/password
2. Server returns JWT token
3. Token is stored in localStorage
4. Token is included in API requests
5. Token is automatically refreshed when needed

## Role-Based Access Control

The app supports three user roles:

- **User (0)** - Basic access to view data
- **Admin (1)** - Full database management
- **Super Admin (2)** - Complete system access

## Responsive Design

The interface is fully responsive and works on:

- Desktop computers
- Tablets
- Mobile phones

## Development

### Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

### Code Style

- Use functional components with hooks
- Follow React best practices
- Use Tailwind CSS for styling
- Implement proper error handling
- Use TypeScript for type safety (optional)

## Deployment

### Environment Variables

```env
REACT_APP_API_URL=https://your-api-domain.com
```

### Build Process

1. Set environment variables
2. Run `npm run build`
3. Deploy the `build` folder to your web server
4. Configure your web server to serve the React app

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/build;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
