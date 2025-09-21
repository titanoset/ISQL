const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./config/swagger');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const tableRoutes = require('./routes/tableRoutes');
const rpcRoutes = require('./routes/rpcRoutes');
const adminRoutes = require('./routes/adminRoutes');

const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { unhandledRejectionHandler, uncaughtExceptionHandler } = require('./middleware/errorHandler');

process.on('unhandledRejection', unhandledRejectionHandler);
process.on('uncaughtException', uncaughtExceptionHandler);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.use((req, res, next) => {
  req.headers['x-requested-with'] = 'XMLHttpRequest';
  next();
});

app.use(helmet({
  contentSecurityPolicy: false,
}));

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000', 'http://127.0.0.1:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Length', 'X-Foo', 'X-Bar']
}));

app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin);
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.sendStatus(200);
});

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    error: 'Too many requests from this IP',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});

app.use(limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'ISQL API Documentation'
}));

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

app.get('/routes', (req, res) => {
  res.json({
    message: 'All available API routes',
    routes: {
      auth: {
        'POST /api/auth/register': {
          description: 'Register new user',
          body: { email: 'string', password: 'string', name: 'string' },
          response: { user: 'object', token: 'string' }
        },
        'POST /api/auth/login': {
          description: 'Login user',
          body: { email: 'string', password: 'string' },
          response: { user: 'object', token: 'string' }
        },
        'GET /api/auth/me': {
          description: 'Get current user info',
          headers: { Authorization: 'Bearer <token>' },
          response: { user: 'object' }
        },
        'POST /api/auth/refresh': {
          description: 'Refresh JWT token',
          body: { token: 'string' },
          response: { user: 'object', token: 'string' }
        }
      },
      tables: {
        'GET /api/tables/{tableName}': {
          description: 'Get all records from table',
          query: { database: 'string', filter: 'object', order: 'string', limit: 'number' },
          headers: { Authorization: 'Bearer <token>' },
          response: { data: 'array', count: 'number' }
        },
        'GET /api/tables/{tableName}/{id}': {
          description: 'Get record by ID',
          query: { database: 'string' },
          headers: { Authorization: 'Bearer <token>' },
          response: { data: 'object' }
        },
        'POST /api/tables/{tableName}': {
          description: 'Create new record',
          body: { database: 'string', recordData: 'object' },
          headers: { Authorization: 'Bearer <token>' },
          response: { data: 'object' }
        },
        'PUT /api/tables/{tableName}/{id}': {
          description: 'Update record',
          body: { database: 'string', updateData: 'object' },
          headers: { Authorization: 'Bearer <token>' },
          response: { data: 'object' }
        },
        'DELETE /api/tables/{tableName}/{id}': {
          description: 'Delete record',
          query: { database: 'string' },
          headers: { Authorization: 'Bearer <token>' },
          response: { success: 'boolean' }
        }
      },
      admin: {
        'GET /api/admin/databases': {
          description: 'List all databases',
          headers: { Authorization: 'Bearer <token>' },
          response: { databases: 'array' }
        },
        'POST /api/admin/databases': {
          description: 'Create database',
          body: { name: 'string', charset: 'string', collation: 'string' },
          headers: { Authorization: 'Bearer <token>' },
          response: { success: 'boolean' }
        },
        'GET /api/admin/monitoring/server': {
          description: 'Get server metrics',
          headers: { Authorization: 'Bearer <token>' },
          response: { server_info: 'object', performance: 'object' }
        }
      }
    }
  });
});

app.get('/', (req, res) => {
  res.json({
    name: 'ISQL REST API',
    version: '1.0.0',
    description: 'REST API для MariaDB с функциональностью Supabase',
    endpoints: {
      auth: '/api/auth',
      tables: '/api/tables',
      rpc: '/api/rpc',
      admin: '/api/admin'
    },
    availableRoutes: {
      auth: {
        'POST /api/auth/register': 'Register new user',
        'POST /api/auth/login': 'Login user',
        'GET /api/auth/me': 'Get current user info',
        'POST /api/auth/refresh': 'Refresh JWT token'
      },
      tables: {
        'GET /api/tables/{tableName}': 'Get all records from table',
        'GET /api/tables/{tableName}/{id}': 'Get record by ID',
        'POST /api/tables/{tableName}': 'Create new record',
        'PUT /api/tables/{tableName}/{id}': 'Update record',
        'PATCH /api/tables/{tableName}/{id}': 'Partial update record',
        'DELETE /api/tables/{tableName}/{id}': 'Delete record',
        'GET /api/tables/{tableName}/count': 'Get record count',
        'POST /api/tables/{tableName}/query': 'Execute SQL query'
      },
      rpc: {
        'GET /api/rpc': 'List RPC functions',
        'POST /api/rpc/{functionName}': 'Execute RPC function',
        'POST /api/rpc': 'Create RPC function',
        'DELETE /api/rpc/{functionName}': 'Delete RPC function'
      },
      admin: {
        'GET /api/admin/databases': 'List all databases',
        'POST /api/admin/databases': 'Create database',
        'GET /api/admin/users': 'List all users',
        'GET /api/admin/monitoring/server': 'Get server metrics',
        'POST /api/admin/backups': 'Create backup'
      }
    },
    examples: {
      'Get all products': 'GET /api/tables/products?database=my_db',
      'Create user': 'POST /api/auth/register',
      'List databases': 'GET /api/admin/databases',
      'Server metrics': 'GET /api/admin/monitoring/server'
    },
    documentation: '/docs',
    health: '/health',
    routes: '/routes'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/rpc', rpcRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 ISQL REST API server running on port ${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}`);
  console.log(`📖 Swagger UI: http://localhost:${PORT}/api-docs`);
  console.log(`🔍 Health Check: http://localhost:${PORT}/health`);
  console.log(`📋 All Routes: http://localhost:${PORT}/routes`);
  console.log(`🔐 Auth Endpoints: http://localhost:${PORT}/api/auth`);
  console.log(`📊 Table Endpoints: http://localhost:${PORT}/api/tables`);
  console.log(`⚡ RPC Endpoints: http://localhost:${PORT}/api/rpc`);
  console.log(`🛠️ Admin Endpoints: http://localhost:${PORT}/api/admin`);
});

module.exports = app;
