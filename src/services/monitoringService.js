const Database = require('../config/database');
const { convertRow } = require('../utils/bigintHelper');

class MonitoringService {
  static async getServerMetrics() {
    try {
      const [status, variables, processes] = await Promise.all([
        Database.query('SHOW STATUS'),
        Database.query('SHOW VARIABLES'),
        Database.query('SHOW PROCESSLIST')
      ]);

      const statusObj = status.reduce((acc, row) => {
        const convertedRow = convertRow(row);
        acc[convertedRow.Variable_name] = convertedRow.Value;
        return acc;
      }, {});

      const variablesObj = variables.reduce((acc, row) => {
        const convertedRow = convertRow(row);
        acc[convertedRow.Variable_name] = convertedRow.Value;
        return acc;
      }, {});

      const convertedProcesses = processes.map(convertRow);
      const processCount = convertedProcesses.length;
      const activeConnections = convertedProcesses.filter(p => p.Command !== 'Sleep').length;
      const sleepingConnections = convertedProcesses.filter(p => p.Command === 'Sleep').length;

      const performanceMetrics = {
        connections: {
          total: processCount,
          active: activeConnections,
          sleeping: sleepingConnections,
          max_connections: parseInt(variablesObj.max_connections) || 0,
          max_used_connections: parseInt(statusObj.Max_used_connections) || 0
        },
        queries: {
          total_queries: parseInt(statusObj.Queries) || 0,
          slow_queries: parseInt(statusObj.Slow_queries) || 0,
          questions: parseInt(statusObj.Questions) || 0,
          uptime: parseInt(statusObj.Uptime) || 0
        },
        memory: {
          key_buffer_size: parseInt(variablesObj.key_buffer_size) || 0,
          innodb_buffer_pool_size: parseInt(variablesObj.innodb_buffer_pool_size) || 0,
          query_cache_size: parseInt(variablesObj.query_cache_size) || 0
        },
        threads: {
          threads_connected: parseInt(statusObj.Threads_connected) || 0,
          threads_running: parseInt(statusObj.Threads_running) || 0,
          thread_cache_size: parseInt(variablesObj.thread_cache_size) || 0
        }
      };

      return {
        server_info: {
          version: variablesObj.version,
          port: parseInt(variablesObj.port) || 0,
          datadir: variablesObj.datadir,
          basedir: variablesObj.basedir
        },
        performance: performanceMetrics,
        status: statusObj,
        variables: variablesObj,
        processes: convertedProcesses.map(p => ({
          id: p.Id,
          user: p.User,
          host: p.Host,
          database: p.db,
          command: p.Command,
          time: p.Time,
          state: p.State,
          info: p.Info
        }))
      };
    } catch (error) {
      console.error('Error getting server metrics:', error);
      throw error;
    }
  }

  static async getDatabaseMetrics(databaseName) {
    try {
      const [tables, tableStats] = await Promise.all([
        Database.query(`
          SELECT 
            TABLE_NAME as \`name\`,
            TABLE_ROWS as \`rows\`,
            ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) as size_mb,
            DATA_LENGTH as data_length,
            INDEX_LENGTH as index_length
          FROM information_schema.TABLES 
          WHERE TABLE_SCHEMA = ?
          ORDER BY (DATA_LENGTH + INDEX_LENGTH) DESC
        `, [databaseName]),
        Database.query(`
          SELECT 
            COUNT(*) as table_count,
            SUM(TABLE_ROWS) as total_rows,
            ROUND(SUM(DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) as total_size_mb
          FROM information_schema.TABLES 
          WHERE TABLE_SCHEMA = ?
        `, [databaseName])
      ]);

      const stats = convertRow(tableStats[0]);

      return {
        database: databaseName,
        summary: {
          table_count: stats.table_count,
          total_rows: stats.total_rows,
          total_size_mb: stats.total_size_mb
        },
        tables: tables.map(convertRow)
      };
    } catch (error) {
      console.error('Error getting database metrics:', error);
      throw error;
    }
  }

  static async getSlowQueries(limit = 10) {
    try {
      await Database.query("SET GLOBAL slow_query_log = 'ON'");
      await Database.query("SET GLOBAL long_query_time = 1");

      const slowQueries = await Database.query(`
        SELECT 
          DIGEST_TEXT as query,
          COUNT_STAR as executions,
          AVG_TIMER_WAIT/1000000000 as avg_time_seconds,
          MAX_TIMER_WAIT/1000000000 as max_time_seconds,
          SUM_TIMER_WAIT/1000000000 as total_time_seconds
        FROM performance_schema.events_statements_summary_by_digest 
        WHERE AVG_TIMER_WAIT > 1000000000
        ORDER BY AVG_TIMER_WAIT DESC
        LIMIT ?
      `, [limit]);

      return slowQueries.map(convertRow);
    } catch (error) {
      console.error('Error getting slow queries:', error);
      throw error;
    }
  }

  static async getTableStats(databaseName, tableName) {
    try {
      const [tableInfo, indexStats] = await Promise.all([
        Database.query(`
          SELECT 
            TABLE_NAME as \`name\`,
            TABLE_ROWS as \`rows\`,
            ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) as size_mb,
            DATA_LENGTH as data_length,
            INDEX_LENGTH as index_length,
            CREATE_TIME as created,
            UPDATE_TIME as updated
          FROM information_schema.TABLES 
          WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
        `, [databaseName, tableName]),
        Database.query(`
          SELECT 
            INDEX_NAME as \`name\`,
            COLUMN_NAME as column,
            NON_UNIQUE as non_unique,
            CARDINALITY as cardinality,
            INDEX_TYPE as type
          FROM information_schema.STATISTICS 
          WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
          ORDER BY INDEX_NAME, SEQ_IN_INDEX
        `, [databaseName, tableName])
      ]);

      if (tableInfo.length === 0) {
        throw new Error('Table not found');
      }

      return {
        table: convertRow(tableInfo[0]),
        indexes: indexStats.map(convertRow)
      };
    } catch (error) {
      console.error('Error getting table stats:', error);
      throw error;
    }
  }

  static async getConnectionStats() {
    try {
      const [connections, userStats] = await Promise.all([
        Database.query(`
          SELECT 
            USER as \`user\`,
            HOST as \`host\`,
            COUNT(*) as connections
          FROM information_schema.PROCESSLIST 
          GROUP BY USER, HOST
          ORDER BY connections DESC
        `),
        Database.query(`
          SELECT 
            USER as \`user\`,
            COUNT(*) as total_connections,
            COUNT(CASE WHEN COMMAND != 'Sleep' THEN 1 END) as active_connections
          FROM information_schema.PROCESSLIST 
          GROUP BY USER
          ORDER BY total_connections DESC
        `)
      ]);

      return {
        by_user_host: connections.map(convertRow),
        by_user: userStats.map(convertRow)
      };
    } catch (error) {
      console.error('Error getting connection stats:', error);
      throw error;
    }
  }

  static async getInnoDBStats() {
    try {
      const innodbStats = await Database.query('SHOW ENGINE INNODB STATUS');
      const innodbMetrics = await Database.query(`
        SELECT 
          VARIABLE_NAME as \`name\`,
          VARIABLE_VALUE as value
        FROM information_schema.GLOBAL_STATUS 
        WHERE VARIABLE_NAME LIKE 'Innodb_%'
        ORDER BY VARIABLE_NAME
      `);

      return {
        status: innodbStats[0]?.Status || null,
        metrics: innodbMetrics.reduce((acc, row) => {
          acc[row.name] = row.value;
          return acc;
        }, {})
      };
    } catch (error) {
      console.error('Error getting InnoDB stats:', error);
      throw error;
    }
  }

  static async getReplicationStatus() {
    try {
      const [masterStatus, slaveStatus] = await Promise.all([
        Database.query('SHOW MASTER STATUS').catch(() => []),
        Database.query('SHOW SLAVE STATUS').catch(() => [])
      ]);

      return {
        master: masterStatus.length > 0 ? masterStatus[0] : null,
        slave: slaveStatus.length > 0 ? slaveStatus[0] : null
      };
    } catch (error) {
      console.error('Error getting replication status:', error);
      throw error;
    }
  }

  static async getSystemInfo() {
    try {
      const systemInfo = await Database.query(`
        SELECT 
          @@version as version,
          @@version_comment as version_comment,
          @@port as port,
          @@datadir as datadir,
          @@basedir as basedir,
          @@socket as socket,
          @@pid_file as pid_file,
          @@log_error as log_error,
          @@slow_query_log_file as slow_query_log_file
      `);

      return systemInfo[0];
    } catch (error) {
      console.error('Error getting system info:', error);
      throw error;
    }
  }
}

module.exports = MonitoringService;
