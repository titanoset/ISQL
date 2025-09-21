const mariadb = require('mariadb');
const { convertQueryResults } = require('../utils/bigintHelper');
require('dotenv').config();

const pool = mariadb.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'isql_db',
  connectionLimit: 10,
  acquireTimeout: 30000,
  timeout: 30000,
  reconnect: true
});

class Database {
  static async query(sql, params = [], database = null) {
    let conn;
    try {
      conn = await pool.getConnection();
      
      if (database) {
        await conn.query(`USE ${database}`);
      }
      
      const result = await conn.query(sql, params);
      return convertQueryResults(result);
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    } finally {
      if (conn) conn.release();
    }
  }

  static async transaction(callback) {
    let conn;
    try {
      conn = await pool.getConnection();
      await conn.beginTransaction();
      const result = await callback(conn);
      await conn.commit();
      return result;
    } catch (error) {
      if (conn) await conn.rollback();
      throw error;
    } finally {
      if (conn) conn.release();
    }
  }

  static async getConnection() {
    return await pool.getConnection();
  }

  static async close() {
    await pool.end();
  }

  static async queryInDatabase(database, sql, params = []) {
    return await this.query(sql, params, database);
  }

  static async getConnectionInfo() {
    let conn;
    try {
      conn = await pool.getConnection();
      const [result] = await conn.query('SELECT CONNECTION_ID() as connection_id, DATABASE() as current_database, USER() as current_user');
      return result;
    } catch (error) {
      console.error('Error getting connection info:', error);
      throw error;
    } finally {
      if (conn) conn.release();
    }
  }

  static async databaseExists(databaseName) {
    try {
      const result = await this.query(
        'SELECT SCHEMA_NAME FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ?',
        [databaseName]
      );
      return result.length > 0;
    } catch (error) {
      console.error('Error checking database existence:', error);
      throw error;
    }
  }

  static async listDatabases() {
    try {
      const result = await this.query('SHOW DATABASES');
      return result.map(row => row.Database);
    } catch (error) {
      console.error('Error listing databases:', error);
      throw error;
    }
  }
}

module.exports = Database;
