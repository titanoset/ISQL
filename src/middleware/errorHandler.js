const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: err.details || err.message
    });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Invalid token',
      code: 'INVALID_TOKEN'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token expired',
      code: 'TOKEN_EXPIRED'
    });
  }

  if (err.code) {
    switch (err.code) {
      case 'ER_DUP_ENTRY':
        return res.status(409).json({
          error: 'Duplicate entry',
          code: 'DUPLICATE_ENTRY',
          field: err.sqlMessage?.split("'")[1] || 'unknown'
        });
      
      case 'ER_NO_REFERENCED_ROW_2':
        return res.status(400).json({
          error: 'Referenced record not found',
          code: 'FOREIGN_KEY_ERROR'
        });
      
      case 'ER_ROW_IS_REFERENCED_2':
        return res.status(400).json({
          error: 'Cannot delete referenced record',
          code: 'REFERENCED_RECORD'
        });
      
      case 'ER_BAD_FIELD_ERROR':
        return res.status(400).json({
          error: 'Invalid field name',
          code: 'INVALID_FIELD',
          field: err.sqlMessage?.split("'")[1] || 'unknown'
        });
      
      case 'ER_NO_SUCH_TABLE':
        return res.status(404).json({
          error: 'Table not found',
          code: 'TABLE_NOT_FOUND'
        });
      
      case 'ER_ACCESS_DENIED_ERROR':
        return res.status(403).json({
          error: 'Database access denied',
          code: 'DB_ACCESS_DENIED'
        });
      
      case 'ECONNREFUSED':
        return res.status(503).json({
          error: 'Database connection failed',
          code: 'DB_CONNECTION_ERROR'
        });
      
      default:
        return res.status(500).json({
          error: 'Database error',
          code: 'DATABASE_ERROR',
          message: err.message
        });
    }
  }

  if (err.message && err.message.includes('Access denied by RLS policy')) {
    return res.status(403).json({
      error: 'Access denied by Row Level Security policy',
      code: 'RLS_ACCESS_DENIED'
    });
  }

  if (err.message && err.message.includes('RPC function')) {
    return res.status(404).json({
      error: err.message,
      code: 'RPC_FUNCTION_ERROR'
    });
  }

  if (err.message && err.message.includes('Dangerous SQL operation')) {
    return res.status(400).json({
      error: err.message,
      code: 'DANGEROUS_SQL'
    });
  }

  if (err.message === 'Invalid token') {
    return res.status(401).json({
      error: 'Invalid or expired token',
      code: 'INVALID_TOKEN'
    });
  }

  if (err.message && err.message.includes('Access denied')) {
    return res.status(403).json({
      error: err.message,
      code: 'ACCESS_DENIED'
    });
  }

  if (err.message && (
    err.message.includes('not found') || 
    err.message.includes('Record not found')
  )) {
    return res.status(404).json({
      error: err.message,
      code: 'NOT_FOUND'
    });
  }

  if (err.message && err.message.includes('required')) {
    return res.status(400).json({
      error: err.message,
      code: 'MISSING_FIELDS'
    });
  }

  res.status(500).json({
    error: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message || 'Internal server error',
    code: 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
};

const notFoundHandler = (req, res) => {
  const availableRoutes = {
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
      databases: {
        'GET /api/admin/databases': 'List all databases',
        'POST /api/admin/databases': 'Create database',
        'DELETE /api/admin/databases/{name}': 'Delete database',
        'GET /api/admin/databases/{name}': 'Get database info',
        'GET /api/admin/databases/{name}/tables': 'List tables in database'
      },
      users: {
        'GET /api/admin/users': 'List all users',
        'POST /api/admin/users': 'Create user',
        'DELETE /api/admin/users/{username}/{host}': 'Delete user',
        'POST /api/admin/users/{username}/{host}/privileges': 'Grant privileges',
        'DELETE /api/admin/users/{username}/{host}/privileges': 'Revoke privileges'
      },
      monitoring: {
        'GET /api/admin/monitoring/server': 'Get server metrics',
        'GET /api/admin/monitoring/databases/{name}': 'Get database metrics',
        'GET /api/admin/monitoring/slow-queries': 'Get slow queries',
        'GET /api/admin/monitoring/connections': 'Get connection stats'
      },
      backups: {
        'POST /api/admin/backups': 'Create backup',
        'GET /api/admin/backups': 'List backups',
        'POST /api/admin/backups/restore': 'Restore from backup'
      },
      server: {
        'GET /api/admin/server/info': 'Get server info',
        'GET /api/admin/server/config': 'Get server config',
        'POST /api/admin/server/config': 'Set server config',
        'POST /api/admin/server/flush-logs': 'Flush logs',
        'POST /api/admin/server/flush-tables': 'Flush tables'
      }
    },
    system: {
      'GET /': 'API information',
      'GET /health': 'Health check'
    }
  };

  res.status(404).json({
    error: 'Endpoint not found',
    code: 'NOT_FOUND',
    path: req.path,
    method: req.method,
    availableRoutes,
    documentation: {
      message: 'Check the available routes above or visit the documentation',
      examples: {
        'Get all products': 'GET /api/tables/products?database=my_db',
        'Create user': 'POST /api/auth/register',
        'List databases': 'GET /api/admin/databases',
        'Server metrics': 'GET /api/admin/monitoring/server'
      }
    }
  });
};

const unhandledRejectionHandler = (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // TODO: In production, here we need to add sending to monitoring system
};

const uncaughtExceptionHandler = (error) => {
  console.error('Uncaught Exception:', error);
  // TODO: In production, here we need to add graceful shutdown
  process.exit(1);
};

module.exports = {
  errorHandler,
  notFoundHandler,
  unhandledRejectionHandler,
  uncaughtExceptionHandler
};
