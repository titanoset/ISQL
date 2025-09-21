const Database = require('../config/database');

class RLSService {
  static async checkTableAccess(tableName, userId, operation) {
    try {
      const policies = await Database.query(`
        SELECT * FROM rls_policies 
        WHERE table_name = ? AND (user_id = ? OR user_id IS NULL)
        AND operation = ?
      `, [tableName, userId, operation]);

      if (policies.length === 0) {
        return { allowed: true, conditions: [] };
      }

      const allowPolicies = policies.filter(p => p.policy_type === 'allow');
      const denyPolicies = policies.filter(p => p.policy_type === 'deny');

      if (denyPolicies.length > 0) {
        return { allowed: false, reason: 'Access denied by RLS policy' };
      }

      if (allowPolicies.length > 0) {
        const conditions = allowPolicies.map(p => p.condition).filter(Boolean);
        return { allowed: true, conditions };
      }

      return { allowed: false, reason: 'No matching RLS policy' };
    } catch (error) {
      console.error('RLS check error:', error);
      // In case of error, allow access (can be changed to deny)
      return { allowed: true, conditions: [] };
    }
  }

  static async applyRLSConditions(tableName, baseQuery, userId, conditions) {
    if (!conditions || conditions.length === 0) {
      return baseQuery;
    }

    let whereClause = '';
    const params = [];

    conditions.forEach((condition, index) => {
      if (index === 0) {
        whereClause += ' WHERE ';
      } else {
        whereClause += ' AND ';
      }
      
      const processedCondition = condition.replace(/\{user_id\}/g, userId);
      whereClause += `(${processedCondition})`;
    });

    return {
      query: baseQuery + whereClause,
      params
    };
  }

  static async createRLSPolicy(tableName, userId, operation, policyType, condition) {
    try {
      await Database.query(`
        INSERT INTO rls_policies (table_name, user_id, operation, policy_type, condition, created_at)
        VALUES (?, ?, ?, ?, ?, NOW())
      `, [tableName, userId, operation, policyType, condition]);
      
      return { success: true };
    } catch (error) {
      console.error('Error creating RLS policy:', error);
      throw error;
    }
  }

  static async deleteRLSPolicy(policyId) {
    try {
      await Database.query('DELETE FROM rls_policies WHERE id = ?', [policyId]);
      return { success: true };
    } catch (error) {
      console.error('Error deleting RLS policy:', error);
      throw error;
    }
  }
}

const rlsMiddleware = async (req, res, next) => {
  try {
    const { tableName } = req.params;
    const userId = req.user?.id;
    const method = req.method;

    let operation;
    switch (method) {
      case 'GET':
        operation = 'select';
        break;
      case 'POST':
        operation = 'insert';
        break;
      case 'PUT':
      case 'PATCH':
        operation = 'update';
        break;
      case 'DELETE':
        operation = 'delete';
        break;
      default:
        operation = 'select';
    }

    const accessCheck = await RLSService.checkTableAccess(tableName, userId, operation);
    
    if (!accessCheck.allowed) {
      return res.status(403).json({
        error: accessCheck.reason || 'Access denied',
        code: 'RLS_ACCESS_DENIED'
      });
    }

    req.rlsConditions = accessCheck.conditions;
    next();
  } catch (error) {
    console.error('RLS middleware error:', error);
    return res.status(500).json({
      error: 'Internal server error',
      code: 'RLS_ERROR'
    });
  }
};

module.exports = {
  RLSService,
  rlsMiddleware
};
