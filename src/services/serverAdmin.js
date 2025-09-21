const Database = require('../config/database');
const { convertRow } = require('../utils/bigintHelper');

class ServerAdmin {
  static async getServerInfo() {
    try {
      const [version, variables, status] = await Promise.all([
        Database.query('SELECT @@version as version, @@version_comment as version_comment'),
        Database.query('SHOW VARIABLES'),
        Database.query('SHOW STATUS')
      ]);

      const variablesObj = variables.reduce((acc, row) => {
        const converted = convertRow(row);
        acc[converted.Variable_name] = converted.Value;
        return acc;
      }, {});

      const statusObj = status.reduce((acc, row) => {
        const converted = convertRow(row);
        acc[converted.Variable_name] = converted.Value;
        return acc;
      }, {});

      return {
        version: convertRow(version[0]),
        configuration: {
          port: variablesObj.port,
          datadir: variablesObj.datadir,
          basedir: variablesObj.basedir,
          socket: variablesObj.socket,
          pid_file: variablesObj.pid_file,
          log_error: variablesObj.log_error,
          max_connections: variablesObj.max_connections,
          innodb_buffer_pool_size: variablesObj.innodb_buffer_pool_size,
          query_cache_size: variablesObj.query_cache_size
        },
        status: {
          uptime: statusObj.Uptime,
          threads_connected: statusObj.Threads_connected,
          threads_running: statusObj.Threads_running,
          questions: statusObj.Questions,
          slow_queries: statusObj.Slow_queries
        }
      };
    } catch (error) {
      console.error('Error getting server info:', error);
      throw error;
    }
  }

  static async getLogFiles() {
    try {
      const logFiles = await Database.query(`
        SELECT 
          VARIABLE_NAME as \`name\`,
          VARIABLE_VALUE as path
        FROM information_schema.GLOBAL_VARIABLES 
        WHERE VARIABLE_NAME IN (
          'log_error', 'general_log_file', 'slow_query_log_file',
          'relay_log_file', 'log_bin_basename'
        )
      `);

      return logFiles.map(convertRow);
    } catch (error) {
      console.error('Error getting log files:', error);
      throw error;
    }
  }

  static async getConfiguration() {
    try {
      const config = await Database.query(`
        SELECT 
          VARIABLE_NAME as \`name\`,
          VARIABLE_VALUE as value
        FROM information_schema.GLOBAL_VARIABLES 
        WHERE VARIABLE_NAME IN (
          'max_connections', 'innodb_buffer_pool_size', 'query_cache_size',
          'key_buffer_size', 'thread_cache_size', 'table_open_cache',
          'sort_buffer_size', 'read_buffer_size', 'read_rnd_buffer_size',
          'myisam_sort_buffer_size', 'tmp_table_size', 'max_heap_table_size'
        )
        ORDER BY VARIABLE_NAME
      `);

      return config.map(convertRow);
    } catch (error) {
      console.error('Error getting configuration:', error);
      throw error;
    }
  }

  static async setConfiguration(variableName, value, scope = 'GLOBAL') {
    try {
      const sql = `SET ${scope} ${variableName} = ${value}`;
      await Database.query(sql);
      
      return { success: true, variable: variableName, value, scope };
    } catch (error) {
      console.error('Error setting configuration:', error);
      throw error;
    }
  }

  static async getEngines() {
    try {
      const engines = await Database.query('SHOW ENGINES');
      return engines.map(convertRow);
    } catch (error) {
      console.error('Error getting engines:', error);
      throw error;
    }
  }

  static async getPlugins() {
    try {
      const plugins = await Database.query('SHOW PLUGINS');
      return plugins.map(convertRow);
    } catch (error) {
      console.error('Error getting plugins:', error);
      throw error;
    }
  }

  static async getCharacterSets() {
    try {
      const charsets = await Database.query('SHOW CHARACTER SET');
      return charsets.map(convertRow);
    } catch (error) {
      console.error('Error getting character sets:', error);
      throw error;
    }
  }

  static async getCollations() {
    try {
      const collations = await Database.query('SHOW COLLATION');
      return collations.map(convertRow);
    } catch (error) {
      console.error('Error getting collations:', error);
      throw error;
    }
  }

  static async flushLogs() {
    try {
      await Database.query('FLUSH LOGS');
      return { success: true, message: 'Logs flushed successfully' };
    } catch (error) {
      console.error('Error flushing logs:', error);
      throw error;
    }
  }

  static async flushTables() {
    try {
      await Database.query('FLUSH TABLES');
      return { success: true, message: 'Tables flushed successfully' };
    } catch (error) {
      console.error('Error flushing tables:', error);
      throw error;
    }
  }

  static async flushPrivileges() {
    try {
      await Database.query('FLUSH PRIVILEGES');
      return { success: true, message: 'Privileges flushed successfully' };
    } catch (error) {
      console.error('Error flushing privileges:', error);
      throw error;
    }
  }

  static async optimizeTable(databaseName, tableName) {
    try {
      await Database.query(`OPTIMIZE TABLE ${databaseName}.${tableName}`);
      return { success: true, table: `${databaseName}.${tableName}` };
    } catch (error) {
      console.error('Error optimizing table:', error);
      throw error;
    }
  }

  static async repairTable(databaseName, tableName) {
    try {
      await Database.query(`REPAIR TABLE ${databaseName}.${tableName}`);
      return { success: true, table: `${databaseName}.${tableName}` };
    } catch (error) {
      console.error('Error repairing table:', error);
      throw error;
    }
  }

  static async analyzeTable(databaseName, tableName) {
    try {
      await Database.query(`ANALYZE TABLE ${databaseName}.${tableName}`);
      return { success: true, table: `${databaseName}.${tableName}` };
    } catch (error) {
      console.error('Error analyzing table:', error);
      throw error;
    }
  }

  static async checkTable(databaseName, tableName) {
    try {
      const result = await Database.query(`CHECK TABLE ${databaseName}.${tableName}`);
      return { success: true, table: `${databaseName}.${tableName}`, result: convertRow(result) };
    } catch (error) {
      console.error('Error checking table:', error);
      throw error;
    }
  }

  static async getTableStatus(databaseName, tableName) {
    try {
      const status = await Database.query(`SHOW TABLE STATUS FROM ${databaseName} LIKE '${tableName}'`);
      return status[0] ? convertRow(status[0]) : null;
    } catch (error) {
      console.error('Error getting table status:', error);
      throw error;
    }
  }

  static async getIndexStatus(databaseName, tableName) {
    try {
      const indexes = await Database.query(`
        SELECT 
          INDEX_NAME as \`name\`,
          COLUMN_NAME as column,
          NON_UNIQUE as non_unique,
          INDEX_TYPE as type,
          CARDINALITY as cardinality,
          SUB_PART as sub_part,
          PACKED as packed,
          NULLABLE as nullable,
          INDEX_COMMENT as comment
        FROM information_schema.STATISTICS 
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
        ORDER BY INDEX_NAME, SEQ_IN_INDEX
      `, [databaseName, tableName]);

      return indexes.map(convertRow);
    } catch (error) {
      console.error('Error getting index status:', error);
      throw error;
    }
  }

  static async getTableSize(databaseName) {
    try {
      const sizes = await Database.query(`
        SELECT 
          TABLE_NAME as table_name,
          ROUND(((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024), 2) as size_mb,
          TABLE_ROWS as \`rows\`,
          DATA_LENGTH as data_length,
          INDEX_LENGTH as index_length
        FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = ?
        ORDER BY (DATA_LENGTH + INDEX_LENGTH) DESC
      `, [databaseName]);

      return sizes.map(convertRow);
    } catch (error) {
      console.error('Error getting table sizes:', error);
      throw error;
    }
  }
}

module.exports = ServerAdmin;
