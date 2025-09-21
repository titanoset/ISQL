const Database = require('../config/database');
const { convertRow } = require('../utils/bigintHelper');

class DatabaseManager {
  static async listDatabases() {
    try {
      const databases = await Database.query('SHOW DATABASES');
      return databases.map(db => {
        const converted = convertRow(db);
        return {
          name: converted.Database,
          collation: converted.Collation || null
        };
      });
    } catch (error) {
      console.error('Error listing databases:', error);
      throw error;
    }
  }

  static async createDatabase(name, charset = 'utf8mb4', collation = 'utf8mb4_unicode_ci') {
    try {
      await Database.query(`CREATE DATABASE ${name} CHARACTER SET ${charset} COLLATE ${collation}`);
      return { success: true, database: name };
    } catch (error) {
      console.error('Error creating database:', error);
      throw error;
    }
  }

  static async dropDatabase(name) {
    try {
      await Database.query(`DROP DATABASE ${name}`);
      return { success: true, database: name };
    } catch (error) {
      console.error('Error dropping database:', error);
      throw error;
    }
  }

  static async getDatabaseInfo(name) {
    try {
      const [dbInfo] = await Database.query(`
        SELECT 
          SCHEMA_NAME as \`name\`,
          DEFAULT_CHARACTER_SET_NAME as charset,
          DEFAULT_COLLATION_NAME as collation,
          ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) as size_mb
        FROM information_schema.SCHEMATA 
        LEFT JOIN information_schema.TABLES ON SCHEMA_NAME = TABLE_SCHEMA
        WHERE SCHEMA_NAME = ?
        GROUP BY SCHEMA_NAME, DEFAULT_CHARACTER_SET_NAME, DEFAULT_COLLATION_NAME
      `, [name]);

      if (!dbInfo) {
        throw new Error('Database not found');
      }

      return convertRow(dbInfo);
    } catch (error) {
      console.error('Error getting database info:', error);
      throw error;
    }
  }

  static async listTables(databaseName) {
    try {
      const tables = await Database.query(`
        SELECT 
          TABLE_NAME as \`name\`,
          TABLE_TYPE as type,
          ENGINE as engine,
          TABLE_ROWS as \`rows\`,
          ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) as size_mb,
          CREATE_TIME as created,
          UPDATE_TIME as updated
        FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = ?
        ORDER BY TABLE_NAME
      `, [databaseName]);

      return tables.map(convertRow);
    } catch (error) {
      console.error('Error listing tables:', error);
      throw error;
    }
  }

  static async getTableInfo(databaseName, tableName) {
    try {
      const [tableInfo] = await Database.query(`
        SELECT 
          TABLE_NAME as \`name\`,
          TABLE_TYPE as type,
          ENGINE as engine,
          TABLE_ROWS as \`rows\`,
          ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) as size_mb,
          CREATE_TIME as created,
          UPDATE_TIME as updated,
          TABLE_COMMENT as comment
        FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
      `, [databaseName, tableName]);

      if (!tableInfo) {
        throw new Error('Table not found');
      }

      return convertRow(tableInfo);
    } catch (error) {
      console.error('Error getting table info:', error);
      throw error;
    }
  }

  static async getTableColumns(databaseName, tableName) {
    try {
      const columns = await Database.query(`
        SELECT 
          COLUMN_NAME as \`name\`,
          DATA_TYPE as type,
          IS_NULLABLE as nullable,
          COLUMN_DEFAULT as default_value,
          COLUMN_KEY as key,
          EXTRA as extra,
          COLUMN_COMMENT as comment
        FROM information_schema.COLUMNS 
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
        ORDER BY ORDINAL_POSITION
      `, [databaseName, tableName]);

      return columns.map(convertRow);
    } catch (error) {
      console.error('Error getting table columns:', error);
      throw error;
    }
  }

  static async getTableIndexes(databaseName, tableName) {
    try {
      const indexes = await Database.query(`
        SELECT 
          INDEX_NAME as \`name\`,
          COLUMN_NAME as column,
          NON_UNIQUE as non_unique,
          INDEX_TYPE as type,
          CARDINALITY as cardinality
        FROM information_schema.STATISTICS 
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
        ORDER BY INDEX_NAME, SEQ_IN_INDEX
      `, [databaseName, tableName]);

      return indexes.map(convertRow);
    } catch (error) {
      console.error('Error getting table indexes:', error);
      throw error;
    }
  }

  static async executeQuery(query, databaseName = null) {
    try {
      if (databaseName) {
        await Database.query(`USE ${databaseName}`);
      }
      
      const result = await Database.query(query);
      return convertRow(result);
    } catch (error) {
      console.error('Error executing query:', error);
      throw error;
    }
  }

  static async getServerStatus() {
    try {
      const status = await Database.query('SHOW STATUS');
      const variables = await Database.query('SHOW VARIABLES');
      
      return {
        status: status.reduce((acc, row) => {
          const converted = convertRow(row);
          acc[converted.Variable_name] = converted.Value;
          return acc;
        }, {}),
        variables: variables.reduce((acc, row) => {
          const converted = convertRow(row);
          acc[converted.Variable_name] = converted.Value;
          return acc;
        }, {})
      };
    } catch (error) {
      console.error('Error getting server status:', error);
      throw error;
    }
  }

  static async getProcessList() {
    try {
      const processes = await Database.query('SHOW PROCESSLIST');
      return processes.map(process => {
        const converted = convertRow(process);
        return {
          id: converted.Id,
          user: converted.User,
          host: converted.Host,
          database: converted.db,
          command: converted.Command,
          time: converted.Time,
          state: converted.State,
          info: converted.Info
        };
      });
    } catch (error) {
      console.error('Error getting process list:', error);
      throw error;
    }
  }

  static async killProcess(processId) {
    try {
      await Database.query(`KILL ${processId}`);
      return { success: true, processId };
    } catch (error) {
      console.error('Error killing process:', error);
      throw error;
    }
  }
}

module.exports = DatabaseManager;
