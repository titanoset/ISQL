const Joi = require('joi');

const validationSchemas = {
  user: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    name: Joi.string().min(2).max(100).optional()
  }),
  
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),
  
  rpcFunction: Joi.object({
    function_name: Joi.string().alphanum().min(3).max(50).required(),
    function_type: Joi.string().valid('sql', 'javascript').required(),
    function_body: Joi.string().min(1).required(),
    description: Joi.string().max(500).optional(),
    requires_auth: Joi.boolean().optional()
  }),
  
  rlsPolicy: Joi.object({
    table_name: Joi.string().required(),
    user_id: Joi.number().integer().optional(),
    operation: Joi.string().valid('select', 'insert', 'update', 'delete').required(),
    policy_type: Joi.string().valid('allow', 'deny').required(),
    condition: Joi.string().required()
  })
};

const validateRequest = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], { 
      abortEarly: false,
      stripUnknown: true 
    });
    
    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value
      }));
      
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: errorDetails
      });
    }
    
    req[property] = value;
    next();
  };
};

const validateQueryParams = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, { 
      abortEarly: false,
      stripUnknown: true 
    });
    
    if (error) {
      const errorDetails = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value
      }));
      
      return res.status(400).json({
        error: 'Query validation failed',
        code: 'QUERY_VALIDATION_ERROR',
        details: errorDetails
      });
    }
    
    req.query = value;
    next();
  };
};

const querySchemas = {
  pagination: Joi.object({
    limit: Joi.number().integer().min(1).max(1000).optional(),
    offset: Joi.number().integer().min(0).optional(),
    page: Joi.number().integer().min(1).optional()
  }),
  
  sorting: Joi.object({
    order: Joi.string().pattern(/^[a-zA-Z_][a-zA-Z0-9_]*\.(asc|desc)$/).optional()
  }),
  
  filtering: Joi.object({
    filter: Joi.object().pattern(
      Joi.string(),
      Joi.alternatives().try(
        Joi.string(),
        Joi.number(),
        Joi.boolean(),
        Joi.date()
      )
    ).optional()
  })
};

const validateId = (req, res, next) => {
  const { id } = req.params;
  
  if (!id || isNaN(parseInt(id))) {
    return res.status(400).json({
      error: 'Invalid ID parameter',
      code: 'INVALID_ID'
    });
  }
  
  req.params.id = parseInt(id);
  next();
};

const validateTableName = (req, res, next) => {
  const { tableName } = req.params;
  
  if (!tableName || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tableName)) {
    return res.status(400).json({
      error: 'Invalid table name',
      code: 'INVALID_TABLE_NAME'
    });
  }
  
  next();
};

const validateSQLQuery = (req, res, next) => {
  const { sql } = req.body;
  
  if (!sql || typeof sql !== 'string') {
    return res.status(400).json({
      error: 'SQL query is required',
      code: 'MISSING_SQL'
    });
  }
  
  const dangerousKeywords = ['DROP', 'DELETE', 'TRUNCATE', 'ALTER', 'CREATE', 'GRANT', 'REVOKE'];
  const upperSQL = sql.toUpperCase();
  
  for (const keyword of dangerousKeywords) {
    if (upperSQL.includes(keyword)) {
      return res.status(400).json({
        error: `Dangerous SQL operation detected: ${keyword}`,
        code: 'DANGEROUS_SQL'
      });
    }
  }
  
  next();
};

module.exports = {
  validationSchemas,
  validateRequest,
  validateQueryParams,
  querySchemas,
  validateId,
  validateTableName,
  validateSQLQuery
};
