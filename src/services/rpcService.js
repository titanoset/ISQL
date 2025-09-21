const Database = require('../config/database');
const { RLSService } = require('../middleware/rls');

class RPCService {
  static async executeFunction(functionName, params = {}, userId = null) {
    try {
      if (userId) {
        const accessCheck = await RLSService.checkTableAccess('rpc_functions', userId, 'execute');
        if (!accessCheck.allowed) {
          throw new Error('Access denied to RPC function');
        }
      }

      const functionInfo = await Database.query(`
        SELECT * FROM rpc_functions 
        WHERE function_name = ? AND active = 1
      `, [functionName]);

      if (functionInfo.length === 0) {
        throw new Error(`RPC function '${functionName}' not found or inactive`);
      }

      const func = functionInfo[0];
      
      if (func.requires_auth && !userId) {
        throw new Error('Authentication required for this RPC function');
      }

      let result;
      if (func.function_type === 'sql') {
        result = await this.executeSQLFunction(func, params, userId);
      } else if (func.function_type === 'javascript') {
        result = await this.executeJSFunction(func, params, userId);
      } else {
        throw new Error(`Unsupported function type: ${func.function_type}`);
      }

      return {
        success: true,
        data: result,
        function_name: functionName,
        execution_time: Date.now()
      };
    } catch (error) {
      console.error('Error in executeFunction:', error);
      throw error;
    }
  }

  static async executeSQLFunction(func, params, userId) {
    try {
      let sql = func.function_body;
      const sqlParams = [];

      Object.entries(params).forEach(([key, value]) => {
        const placeholder = `{${key}}`;
        if (sql.includes(placeholder)) {
          sql = sql.replace(new RegExp(placeholder, 'g'), '?');
          sqlParams.push(value);
        }
      });

      if (sql.includes('{user_id}') && userId) {
        sql = sql.replace(/{user_id}/g, '?');
        sqlParams.push(userId);
      }

      const results = await Database.query(sql, sqlParams);
      return results;
    } catch (error) {
      console.error('Error executing SQL function:', error);
      throw error;
    }
  }

  static async executeJSFunction(func, params, userId) {
    try {
      // WARNING: Executing JavaScript code can be dangerous
      // TODO: In production, fix code execution
      
      const functionCode = func.function_body;
      
      const context = {
        params,
        userId,
        Database,
        console: {
          log: (...args) => console.log('[RPC]', ...args)
        }
      };

      const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
      const fn = new AsyncFunction('context', `
        const { params, userId, Database, console } = context;
        ${functionCode}
      `);

      const result = await fn(context);
      return result;
    } catch (error) {
      console.error('Error executing JS function:', error);
      throw error;
    }
  }

  static async createFunction(functionName, functionType, functionBody, options = {}) {
    try {
      const {
        description = '',
        requires_auth = true,
        active = true,
        created_by = null
      } = options;

      await Database.query(`
        INSERT INTO rpc_functions 
        (function_name, function_type, function_body, description, requires_auth, active, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
      `, [functionName, functionType, functionBody, description, requires_auth, active, created_by]);

      return { success: true, function_name: functionName };
    } catch (error) {
      console.error('Error creating RPC function:', error);
      throw error;
    }
  }

  static async listFunctions(userId = null) {
    try {
      let query = 'SELECT * FROM rpc_functions WHERE active = 1';
      const params = [];

      if (userId) {
        query += ' AND (requires_auth = 0 OR created_by = ?)';
        params.push(userId);
      }

      const functions = await Database.query(query, params);
      
      return functions.map(func => ({
        function_name: func.function_name,
        description: func.description,
        requires_auth: func.requires_auth,
        created_at: func.created_at
      }));
    } catch (error) {
      console.error('Error listing RPC functions:', error);
      throw error;
    }
  }

  static async deleteFunction(functionName, userId = null) {
    try {
      if (userId) {
        const functionInfo = await Database.query(`
          SELECT created_by FROM rpc_functions WHERE function_name = ?
        `, [functionName]);

        if (functionInfo.length === 0) {
          throw new Error('Function not found');
        }

        if (functionInfo[0].created_by !== userId) {
          throw new Error('Access denied: You can only delete your own functions');
        }
      }

      await Database.query(`
        UPDATE rpc_functions SET active = 0 WHERE function_name = ?
      `, [functionName]);

      return { success: true, function_name: functionName };
    } catch (error) {
      console.error('Error deleting RPC function:', error);
      throw error;
    }
  }
}

module.exports = RPCService;
