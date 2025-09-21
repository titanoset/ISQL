const Database = require('../config/database');
const { convertRow } = require('../utils/bigintHelper');

class UserManager {
  static async listUsers() {
    try {
      const users = await Database.query(`
        SELECT 
          User as \`username\`,
          Host as \`host\`,
          plugin as plugin,
          authentication_string as password_hash,
          password_expired as password_expired
        FROM mysql.user
        ORDER BY User, Host
      `);

      return users.map(convertRow);
    } catch (error) {
      console.error('Error listing users:', error);
      throw error;
    }
  }

  static async createUser(username, host, password, options = {}) {
    try {
      const {
        requireSSL = false,
        maxConnections = 0,
        maxQueries = 0,
        maxUpdates = 0,
        maxUserConnections = 0
      } = options;

      let createUserSQL = `CREATE USER '${username}'@'${host}' IDENTIFIED BY '${password}'`;
      
      if (requireSSL) {
        createUserSQL += ' REQUIRE SSL';
      }

      await Database.query(createUserSQL);

      if (maxConnections > 0 || maxQueries > 0 || maxUpdates > 0 || maxUserConnections > 0) {
        let alterUserSQL = `ALTER USER '${username}'@'${host}' WITH`;
        const limits = [];

        if (maxConnections > 0) limits.push(`MAX_CONNECTIONS_PER_HOUR ${maxConnections}`);
        if (maxQueries > 0) limits.push(`MAX_QUERIES_PER_HOUR ${maxQueries}`);
        if (maxUpdates > 0) limits.push(`MAX_UPDATES_PER_HOUR ${maxUpdates}`);
        if (maxUserConnections > 0) limits.push(`MAX_USER_CONNECTIONS ${maxUserConnections}`);

        if (limits.length > 0) {
          alterUserSQL += ' ' + limits.join(' ');
          await Database.query(alterUserSQL);
        }
      }

      return { success: true, username, host };
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  static async dropUser(username, host) {
    try {
      await Database.query(`DROP USER '${username}'@'${host}'`);
      return { success: true, username, host };
    } catch (error) {
      console.error('Error dropping user:', error);
      throw error;
    }
  }

  static async grantPrivileges(username, host, privileges, database = '*', table = '*') {
    try {
      const privilegeList = Array.isArray(privileges) ? privileges.join(', ') : privileges;
      const grantSQL = `GRANT ${privilegeList} ON ${database}.${table} TO '${username}'@'${host}'`;
      
      await Database.query(grantSQL);
      await Database.query('FLUSH PRIVILEGES');
      
      return { success: true, username, host, privileges };
    } catch (error) {
      console.error('Error granting privileges:', error);
      throw error;
    }
  }

  static async revokePrivileges(username, host, privileges, database = '*', table = '*') {
    try {
      const privilegeList = Array.isArray(privileges) ? privileges.join(', ') : privileges;
      const revokeSQL = `REVOKE ${privilegeList} ON ${database}.${table} FROM '${username}'@'${host}'`;
      
      await Database.query(revokeSQL);
      await Database.query('FLUSH PRIVILEGES');
      
      return { success: true, username, host, privileges };
    } catch (error) {
      console.error('Error revoking privileges:', error);
      throw error;
    }
  }

  static async getUserPrivileges(username, host) {
    try {
      const privileges = await Database.query(`
        SELECT 
          GRANTEE as \`user\`,
          TABLE_SCHEMA as database,
          TABLE_NAME as table_name,
          PRIVILEGE_TYPE as privilege,
          IS_GRANTABLE as is_grantable
        FROM information_schema.USER_PRIVILEGES 
        WHERE GRANTEE = "'${username}"@"${host}"'
        ORDER BY TABLE_SCHEMA, TABLE_NAME, PRIVILEGE_TYPE
      `);

      return privileges.map(convertRow);
    } catch (error) {
      console.error('Error getting user privileges:', error);
      throw error;
    }
  }

  static async changePassword(username, host, newPassword) {
    try {
      await Database.query(`ALTER USER '${username}'@'${host}' IDENTIFIED BY '${newPassword}'`);
      return { success: true, username, host };
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  }

  static async lockUser(username, host) {
    try {
      await Database.query(`ALTER USER '${username}'@'${host}' ACCOUNT LOCK`);
      return { success: true, username, host };
    } catch (error) {
      console.error('Error locking user:', error);
      throw error;
    }
  }

  static async unlockUser(username, host) {
    try {
      await Database.query(`ALTER USER '${username}'@'${host}' ACCOUNT UNLOCK`);
      return { success: true, username, host };
    } catch (error) {
      console.error('Error unlocking user:', error);
      throw error;
    }
  }

  static async setPasswordExpiration(username, host, days) {
    try {
      if (days === 0) {
        await Database.query(`ALTER USER '${username}'@'${host}' PASSWORD EXPIRE NEVER`);
      } else {
        await Database.query(`ALTER USER '${username}'@'${host}' PASSWORD EXPIRE INTERVAL ${days} DAY`);
      }
      return { success: true, username, host, days };
    } catch (error) {
      console.error('Error setting password expiration:', error);
      throw error;
    }
  }

  static async getUserInfo(username, host) {
    try {
      const [userInfo] = await Database.query(`
        SELECT 
          User as \`username\`,
          Host as \`host\`,
          plugin as plugin,
          authentication_string as password_hash,
          password_expired as password_expired
        FROM mysql.user
        WHERE User = ? AND Host = ?
      `, [username, host]);

      if (!userInfo) {
        throw new Error('User not found');
      }

      return convertRow(userInfo);
    } catch (error) {
      console.error('Error getting user info:', error);
      throw error;
    }
  }
}

module.exports = UserManager;
