const { exec } = require('child_process');
const fs = require('fs').promises;
const path = require('path');

class BackupManager {
  static async createBackup(databaseName, options = {}) {
    try {
      const {
        outputPath = './backups',
        compress = true,
        includeData = true,
        includeStructure = true,
        tables = [],
        excludeTables = []
      } = options;

      await fs.mkdir(outputPath, { recursive: true });

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `${databaseName}_${timestamp}.sql`;
      const filepath = path.join(outputPath, filename);

      let mysqldumpCmd = `mysqldump -h ${process.env.DB_HOST} -P ${process.env.DB_PORT} -u ${process.env.DB_USER}`;
      
      if (process.env.DB_PASSWORD) {
        mysqldumpCmd += ` -p${process.env.DB_PASSWORD}`;
      }

      if (!includeData) mysqldumpCmd += ' --no-data';
      if (!includeStructure) mysqldumpCmd += ' --no-create-info';
      if (compress) mysqldumpCmd += ' --compress';

      if (tables.length > 0) {
        mysqldumpCmd += ` ${databaseName} ${tables.join(' ')}`;
      } else {
        mysqldumpCmd += ` ${databaseName}`;
      }

      if (excludeTables.length > 0) {
        excludeTables.forEach(table => {
          mysqldumpCmd += ` --ignore-table=${databaseName}.${table}`;
        });
      }

      mysqldumpCmd += ` > ${filepath}`;

      return new Promise((resolve, reject) => {
        exec(mysqldumpCmd, (error, stdout, stderr) => {
          if (error) {
            console.error('Backup error:', error);
            reject(error);
            return;
          }

          if (stderr) {
            console.warn('Backup warning:', stderr);
          }

          resolve({
            success: true,
            database: databaseName,
            filepath,
            filename,
            size: 0
          });
        });
      });
    } catch (error) {
      console.error('Error creating backup:', error);
      throw error;
    }
  }

  static async restoreBackup(databaseName, backupPath, options = {}) {
    try {
      const {
        createDatabase = true,
        dropDatabase = false
      } = options;

      let mysqlCmd = `mysql -h ${process.env.DB_HOST} -P ${process.env.DB_PORT} -u ${process.env.DB_USER}`;
      
      if (process.env.DB_PASSWORD) {
        mysqlCmd += ` -p${process.env.DB_PASSWORD}`;
      }

      if (createDatabase) {
        mysqlCmd += ` -e "CREATE DATABASE IF NOT EXISTS ${databaseName};"`;
      }

      if (dropDatabase) {
        mysqlCmd += ` -e "DROP DATABASE IF EXISTS ${databaseName}; CREATE DATABASE ${databaseName};"`;
      }

      mysqlCmd += ` ${databaseName} < ${backupPath}`;

      return new Promise((resolve, reject) => {
        exec(mysqlCmd, (error, stdout, stderr) => {
          if (error) {
            console.error('Restore error:', error);
            reject(error);
            return;
          }

          if (stderr) {
            console.warn('Restore warning:', stderr);
          }

          resolve({
            success: true,
            database: databaseName,
            backupPath
          });
        });
      });
    } catch (error) {
      console.error('Error restoring backup:', error);
      throw error;
    }
  }

  static async listBackups(backupPath = './backups') {
    try {
      const files = await fs.readdir(backupPath);
      const backupFiles = files.filter(file => file.endsWith('.sql'));
      
      const backups = await Promise.all(
        backupFiles.map(async (file) => {
          const filepath = path.join(backupPath, file);
          const stats = await fs.stat(filepath);
          
          return {
            filename: file,
            filepath,
            size: stats.size,
            created: stats.birthtime,
            modified: stats.mtime
          };
        })
      );

      return backups.sort((a, b) => b.created - a.created);
    } catch (error) {
      console.error('Error listing backups:', error);
      throw error;
    }
  }

  static async deleteBackup(backupPath) {
    try {
      await fs.unlink(backupPath);
      return { success: true, backupPath };
    } catch (error) {
      console.error('Error deleting backup:', error);
      throw error;
    }
  }

  static async getBackupInfo(backupPath) {
    try {
      const stats = await fs.stat(backupPath);
      return {
        filepath: backupPath,
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime
      };
    } catch (error) {
      console.error('Error getting backup info:', error);
      throw error;
    }
  }

  static async scheduleBackup(databaseName, schedule, options = {}) {
    try {
      // Here we can integrate with cron or task scheduler
      // For now, we just return the schedule information
      return {
        success: true,
        database: databaseName,
        schedule,
        options,
        message: 'Backup scheduled (implementation required)'
      };
    } catch (error) {
      console.error('Error scheduling backup:', error);
      throw error;
    }
  }

  static async validateBackup(backupPath) {
    try {
      const stats = await fs.stat(backupPath);
      
      if (stats.size === 0) {
        throw new Error('Backup file is empty');
      }

      if (!backupPath.endsWith('.sql')) {
        throw new Error('Invalid backup file format');
      }

      return {
        valid: true,
        filepath: backupPath,
        size: stats.size
      };
    } catch (error) {
      console.error('Error validating backup:', error);
      throw error;
    }
  }
}

module.exports = BackupManager;
