const Database = require('../config/database');
const QueryBuilder = require('./queryBuilder');
const { RLSService } = require('../middleware/rls');

class CRUDService {
  static async findAll(tableName, options = {}, userId = null, database = null) {
    try {
      let finalOptions = { ...options };
      if (userId) {
        const accessCheck = await RLSService.checkTableAccess(tableName, userId, 'select');
        if (!accessCheck.allowed) {
          throw new Error('Access denied by RLS policy');
        }
        
        if (accessCheck.conditions && accessCheck.conditions.length > 0) {
          const rlsCondition = accessCheck.conditions.join(' AND ');
          if (finalOptions.where) {
            finalOptions.where = `(${finalOptions.where}) AND (${rlsCondition})`;
          } else {
            finalOptions.where = rlsCondition;
          }
        }
      }

      const { query, params } = QueryBuilder.buildSelectQuery(tableName, finalOptions);
      const results = await Database.query(query, params, database);
      
      return {
        data: results,
        count: results.length
      };
    } catch (error) {
      console.error('Error in findAll:', error);
      throw error;
    }
  }

  static async findById(tableName, id, userId = null, database = null) {
    try {
      const options = {
        where: { id }
      };

      if (userId) {
        const accessCheck = await RLSService.checkTableAccess(tableName, userId, 'select');
        if (!accessCheck.allowed) {
          throw new Error('Access denied by RLS policy');
        }
      }

      const { query, params } = QueryBuilder.buildSelectQuery(tableName, options);
      const results = await Database.query(query, params, database);
      
      return results[0] || null;
    } catch (error) {
      console.error('Error in findById:', error);
      throw error;
    }
  }

  static async create(tableName, data, userId = null, database = null) {
    try {
      if (userId) {
        const accessCheck = await RLSService.checkTableAccess(tableName, userId, 'insert');
        if (!accessCheck.allowed) {
          throw new Error('Access denied by RLS policy');
        }
      }

      const enrichedData = {
        ...data,
        created_at: new Date(),
        updated_at: new Date()
      };

      if (userId) {
        enrichedData.created_by = userId;
        enrichedData.updated_by = userId;
      }

      const { query, params } = QueryBuilder.buildInsertQuery(tableName, enrichedData);
      const result = await Database.query(query, params, database);
      
      return {
        id: result.insertId,
        ...enrichedData
      };
    } catch (error) {
      console.error('Error in create:', error);
      throw error;
    }
  }

  static async update(tableName, id, data, userId = null, database = null) {
    try {
      if (userId) {
        const accessCheck = await RLSService.checkTableAccess(tableName, userId, 'update');
        if (!accessCheck.allowed) {
          throw new Error('Access denied by RLS policy');
        }
      }

      const enrichedData = {
        ...data,
        updated_at: new Date()
      };

      if (userId) {
        enrichedData.updated_by = userId;
      }

      const { query, params } = QueryBuilder.buildUpdateQuery(tableName, enrichedData, { id });
      const result = await Database.query(query, params, database);
      
      if (result.affectedRows === 0) {
        throw new Error('Record not found or no changes made');
      }

      return await this.findById(tableName, id, userId, database);
    } catch (error) {
      console.error('Error in update:', error);
      throw error;
    }
  }

  static async delete(tableName, id, userId = null, database = null) {
    try {
      if (userId) {
        const accessCheck = await RLSService.checkTableAccess(tableName, userId, 'delete');
        if (!accessCheck.allowed) {
          throw new Error('Access denied by RLS policy');
        }
      }

      const { query, params } = QueryBuilder.buildDeleteQuery(tableName, { id });
      const result = await Database.query(query, params, database);
      
      if (result.affectedRows === 0) {
        throw new Error('Record not found');
      }

      return { success: true, affectedRows: result.affectedRows };
    } catch (error) {
      console.error('Error in delete:', error);
      throw error;
    }
  }

  static async count(tableName, where = {}, userId = null, database = null) {
    try {
      const options = {
        select: 'COUNT(*) as count',
        where
      };
      
      if (userId) {
        const accessCheck = await RLSService.checkTableAccess(tableName, userId, 'select');
        if (!accessCheck.allowed) {
          throw new Error('Access denied by RLS policy');
        }
      }

      const { query, params } = QueryBuilder.buildSelectQuery(tableName, options);
      const results = await Database.query(query, params, database);
      
      return results[0].count;
    } catch (error) {
      console.error('Error in count:', error);
      throw error;
    }
  }

  static async executeRawQuery(sql, params = [], database = null) {
    try {
      const results = await Database.query(sql, params, database);
      return results;
    } catch (error) {
      console.error('Error in executeRawQuery:', error);
      throw error;
    }
  }
}

module.exports = CRUDService;
