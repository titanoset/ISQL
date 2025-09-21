const express = require('express');
const Database = require('../config/database');
const DatabaseManager = require('../services/databaseManager');
const UserManager = require('../services/userManager');
const MonitoringService = require('../services/monitoringService');
const BackupManager = require('../services/backupManager');
const ServerAdmin = require('../services/serverAdmin');
const { authenticateToken, requireRole, ROLES } = require('../middleware/auth');
const { validateRequest, validationSchemas } = require('../middleware/validation');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Administration
 *     description: Административные функции для управления сервером, базами данных и пользователями
 *   - name: Monitoring
 *     description: Мониторинг производительности и статистики сервера
 *   - name: Backup
 *     description: Резервное копирование и восстановление данных
 */

const requireAdmin = requireRole(ROLES.ADMIN);
const requireSuperAdmin = requireRole(ROLES.SUPER_ADMIN);

// ==================== УПРАВЛЕНИЕ БАЗАМИ ДАННЫХ ====================

/**
 * @swagger
 * /api/admin/databases:
 *   get:
 *     summary: Получить список всех баз данных
 *     description: Возвращает список всех баз данных на сервере с их характеристиками
 *     tags: [Administration]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список баз данных
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 databases:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Database'
 *       401:
 *         description: Требуется аутентификация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Недостаточно прав
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/databases', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const databases = await DatabaseManager.listDatabases();
    res.json({ databases });
  } catch (error) {
    console.error('Error listing databases:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'LIST_DATABASES_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/admin/databases:
 *   post:
 *     summary: Создать новую базу данных
 *     description: Создает новую базу данных на сервере
 *     tags: [Administration]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: Название базы данных
 *               charset:
 *                 type: string
 *                 default: utf8mb4
 *                 description: Набор символов
 *               collation:
 *                 type: string
 *                 default: utf8mb4_unicode_ci
 *                 description: Кодировка
 *     responses:
 *       201:
 *         description: База данных создана успешно
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 database:
 *                   type: string
 *       400:
 *         description: Неверные данные
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Требуется аутентификация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Недостаточно прав
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/databases', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, charset = 'utf8mb4', collation = 'utf8mb4_unicode_ci' } = req.body;
    
    if (!name) {
      return res.status(400).json({
        error: 'Database name is required',
        code: 'MISSING_NAME'
      });
    }

    const result = await DatabaseManager.createDatabase(name, charset, collation);
    res.status(201).json(result);
  } catch (error) {
    console.error('Error creating database:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'CREATE_DATABASE_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/admin/databases/{name}:
 *   delete:
 *     summary: Удалить базу данных
 *     description: Удаляет базу данных с сервера (необратимая операция)
 *     tags: [Administration]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Название базы данных
 *     responses:
 *       200:
 *         description: База данных удалена успешно
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 database:
 *                   type: string
 *       401:
 *         description: Требуется аутентификация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Недостаточно прав
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: База данных не найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

router.delete('/databases/:name', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name } = req.params;
    const result = await DatabaseManager.dropDatabase(name);
    res.json(result);
  } catch (error) {
    console.error('Error dropping database:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'DROP_DATABASE_ERROR'
    });
  }
});

router.get('/databases/:name', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name } = req.params;
    const info = await DatabaseManager.getDatabaseInfo(name);
    res.json({ database: info });
  } catch (error) {
    console.error('Error getting database info:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_DATABASE_INFO_ERROR'
    });
  }
});

router.get('/databases/:name/tables', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name } = req.params;
    const tables = await DatabaseManager.listTables(name);
    res.json({ tables });
  } catch (error) {
    console.error('Error listing tables:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'LIST_TABLES_ERROR'
    });
  }
});

// ==================== УПРАВЛЕНИЕ ПОЛЬЗОВАТЕЛЯМИ ====================

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Получить список пользователей
 *     description: Возвращает список всех пользователей MariaDB
 *     tags: [Administration]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список пользователей
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       username:
 *                         type: string
 *                         description: Имя пользователя
 *                       host:
 *                         type: string
 *                         description: Хост пользователя
 *                       created:
 *                         type: string
 *                         format: date-time
 *                         description: Дата создания
 *       401:
 *         description: Требуется аутентификация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Недостаточно прав
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await UserManager.listUsers();
    res.json({ users });
  } catch (error) {
    console.error('Error listing users:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'LIST_USERS_ERROR'
    });
  }
});

router.post('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, host, password, options = {} } = req.body;
    
    if (!username || !host || !password) {
      return res.status(400).json({
        error: 'Username, host, and password are required',
        code: 'MISSING_FIELDS'
      });
    }

    const result = await UserManager.createUser(username, host, password, options);
    res.status(201).json(result);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'CREATE_USER_ERROR'
    });
  }
});

router.delete('/users/:username/:host', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, host } = req.params;
    const result = await UserManager.dropUser(username, host);
    res.json(result);
  } catch (error) {
    console.error('Error dropping user:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'DROP_USER_ERROR'
    });
  }
});

router.post('/users/:username/:host/privileges', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, host } = req.params;
    const { privileges, database = '*', table = '*' } = req.body;
    
    if (!privileges) {
      return res.status(400).json({
        error: 'Privileges are required',
        code: 'MISSING_PRIVILEGES'
      });
    }

    const result = await UserManager.grantPrivileges(username, host, privileges, database, table);
    res.json(result);
  } catch (error) {
    console.error('Error granting privileges:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GRANT_PRIVILEGES_ERROR'
    });
  }
});

router.delete('/users/:username/:host/privileges', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, host } = req.params;
    const { privileges, database = '*', table = '*' } = req.body;
    
    if (!privileges) {
      return res.status(400).json({
        error: 'Privileges are required',
        code: 'MISSING_PRIVILEGES'
      });
    }

    const result = await UserManager.revokePrivileges(username, host, privileges, database, table);
    res.json(result);
  } catch (error) {
    console.error('Error revoking privileges:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'REVOKE_PRIVILEGES_ERROR'
    });
  }
});

router.get('/users/:username/:host/privileges', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, host } = req.params;
    const privileges = await UserManager.getUserPrivileges(username, host);
    res.json({ privileges });
  } catch (error) {
    console.error('Error getting user privileges:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_USER_PRIVILEGES_ERROR'
    });
  }
});

// ==================== МОНИТОРИНГ ====================

/**
 * @swagger
 * /api/admin/monitoring/server:
 *   get:
 *     summary: Получить метрики сервера
 *     description: Возвращает общие метрики производительности MariaDB сервера
 *     tags: [Monitoring]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Метрики сервера
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ServerMetrics'
 *       401:
 *         description: Требуется аутентификация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Недостаточно прав
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/monitoring/server', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const metrics = await MonitoringService.getServerMetrics();
    res.json(metrics);
  } catch (error) {
    console.error('Error getting server metrics:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_SERVER_METRICS_ERROR'
    });
  }
});

router.get('/monitoring/databases/:name', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name } = req.params;
    const metrics = await MonitoringService.getDatabaseMetrics(name);
    res.json(metrics);
  } catch (error) {
    console.error('Error getting database metrics:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_DATABASE_METRICS_ERROR'
    });
  }
});

router.get('/monitoring/slow-queries', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const slowQueries = await MonitoringService.getSlowQueries(parseInt(limit));
    res.json({ slowQueries });
  } catch (error) {
    console.error('Error getting slow queries:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_SLOW_QUERIES_ERROR'
    });
  }
});

router.get('/monitoring/connections', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const stats = await MonitoringService.getConnectionStats();
    res.json(stats);
  } catch (error) {
    console.error('Error getting connection stats:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_CONNECTION_STATS_ERROR'
    });
  }
});

// ==================== БЭКАПЫ ====================

router.post('/backups', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { database, options = {} } = req.body;
    
    if (!database) {
      return res.status(400).json({
        error: 'Database name is required',
        code: 'MISSING_DATABASE'
      });
    }

    const result = await BackupManager.createBackup(database, options);
    res.status(201).json(result);
  } catch (error) {
    console.error('Error creating backup:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'CREATE_BACKUP_ERROR'
    });
  }
});

router.get('/backups', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { path = './backups' } = req.query;
    const backups = await BackupManager.listBackups(path);
    res.json({ backups });
  } catch (error) {
    console.error('Error listing backups:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'LIST_BACKUPS_ERROR'
    });
  }
});

router.post('/backups/restore', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { database, backupPath, options = {} } = req.body;
    
    if (!database || !backupPath) {
      return res.status(400).json({
        error: 'Database name and backup path are required',
        code: 'MISSING_FIELDS'
      });
    }

    const result = await BackupManager.restoreBackup(database, backupPath, options);
    res.json(result);
  } catch (error) {
    console.error('Error restoring backup:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'RESTORE_BACKUP_ERROR'
    });
  }
});

// ==================== АДМИНИСТРИРОВАНИЕ СЕРВЕРА ====================
router.get('/server/info', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const info = await ServerAdmin.getServerInfo();
    res.json(info);
  } catch (error) {
    console.error('Error getting server info:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_SERVER_INFO_ERROR'
    });
  }
});

router.get('/server/config', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const config = await ServerAdmin.getConfiguration();
    res.json({ config });
  } catch (error) {
    console.error('Error getting server config:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_SERVER_CONFIG_ERROR'
    });
  }
});

router.post('/server/config', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { variable, value, scope = 'GLOBAL' } = req.body;
    
    if (!variable || value === undefined) {
      return res.status(400).json({
        error: 'Variable name and value are required',
        code: 'MISSING_FIELDS'
      });
    }

    const result = await ServerAdmin.setConfiguration(variable, value, scope);
    res.json(result);
  } catch (error) {
    console.error('Error setting server config:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'SET_SERVER_CONFIG_ERROR'
    });
  }
});

router.get('/server/engines', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const engines = await ServerAdmin.getEngines();
    res.json({ engines });
  } catch (error) {
    console.error('Error getting engines:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_ENGINES_ERROR'
    });
  }
});

router.get('/server/plugins', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const plugins = await ServerAdmin.getPlugins();
    res.json({ plugins });
  } catch (error) {
    console.error('Error getting plugins:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_PLUGINS_ERROR'
    });
  }
});

router.get('/server/charsets', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const charsets = await ServerAdmin.getCharacterSets();
    res.json({ charsets });
  } catch (error) {
    console.error('Error getting character sets:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_CHARSETS_ERROR'
    });
  }
});

router.get('/server/collations', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const collations = await ServerAdmin.getCollations();
    res.json({ collations });
  } catch (error) {
    console.error('Error getting collations:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_COLLATIONS_ERROR'
    });
  }
});

router.post('/server/flush-logs', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await ServerAdmin.flushLogs();
    res.json(result);
  } catch (error) {
    console.error('Error flushing logs:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'FLUSH_LOGS_ERROR'
    });
  }
});

router.post('/server/flush-tables', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await ServerAdmin.flushTables();
    res.json(result);
  } catch (error) {
    console.error('Error flushing tables:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'FLUSH_TABLES_ERROR'
    });
  }
});

router.post('/server/flush-privileges', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await ServerAdmin.flushPrivileges();
    res.json(result);
  } catch (error) {
    console.error('Error flushing privileges:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'FLUSH_PRIVILEGES_ERROR'
    });
  }
});

// ==================== УПРАВЛЕНИЕ ТАБЛИЦАМИ ====================
router.post('/tables/:database/:table/optimize', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { database, table } = req.params;
    const result = await ServerAdmin.optimizeTable(database, table);
    res.json(result);
  } catch (error) {
    console.error('Error optimizing table:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'OPTIMIZE_TABLE_ERROR'
    });
  }
});

router.post('/tables/:database/:table/repair', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { database, table } = req.params;
    const result = await ServerAdmin.repairTable(database, table);
    res.json(result);
  } catch (error) {
    console.error('Error repairing table:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'REPAIR_TABLE_ERROR'
    });
  }
});

router.post('/tables/:database/:table/analyze', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { database, table } = req.params;
    const result = await ServerAdmin.analyzeTable(database, table);
    res.json(result);
  } catch (error) {
    console.error('Error analyzing table:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'ANALYZE_TABLE_ERROR'
    });
  }
});

router.post('/tables/:database/:table/check', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { database, table } = req.params;
    const result = await ServerAdmin.checkTable(database, table);
    res.json(result);
  } catch (error) {
    console.error('Error checking table:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'CHECK_TABLE_ERROR'
    });
  }
});

router.get('/databases/:name/sizes', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name } = req.params;
    const sizes = await ServerAdmin.getTableSize(name);
    res.json({ sizes });
  } catch (error) {
    console.error('Error getting table sizes:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_TABLE_SIZES_ERROR'
    });
  }
});

// ==================== ВЫПОЛНЕНИЕ SQL ====================
router.post('/sql', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { query, database } = req.body;
    
    if (!query) {
      return res.status(400).json({
        error: 'SQL query is required',
        code: 'MISSING_QUERY'
      });
    }

    const result = await DatabaseManager.executeQuery(query, database);
    res.json({ result });
  } catch (error) {
    console.error('Error executing SQL:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'EXECUTE_SQL_ERROR'
    });
  }
});

// ==================== УПРАВЛЕНИЕ РОЛЯМИ ПОЛЬЗОВАТЕЛЕЙ ====================
router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await Database.query(`
      SELECT id, email, name, role, created_at, updated_at 
      FROM users 
      ORDER BY created_at DESC
    `);
    
    res.json({
      users: users.map(user => ({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        role_name: user.role === 2 ? 'Super Admin' : user.role === 1 ? 'Admin' : 'User',
        created_at: user.created_at,
        updated_at: user.updated_at
      }))
    });
  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({
      error: 'Failed to get users',
      code: 'GET_USERS_ERROR'
    });
  }
});

router.patch('/users/:userId/role', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    
    if (role < 0 || role > 2) {
      return res.status(400).json({
        error: 'Invalid role. Must be 0 (user), 1 (admin), or 2 (super admin)',
        code: 'INVALID_ROLE'
      });
    }
    
    const users = await Database.query(
      'SELECT id, email, role FROM users WHERE id = ?',
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }
    
    const user = users[0];
    
    // We cannot change the role of super admin to anything other than super admin if there is only one super admin
    if (user.role === 2 && role < 2) {
      const superAdmins = await Database.query(
        'SELECT COUNT(*) as count FROM users WHERE role = 2'
      );
      
      if (superAdmins[0].count <= 1) {
        return res.status(403).json({
          error: 'Cannot remove super admin role from the last super admin',
          code: 'LAST_SUPER_ADMIN'
        });
      }
    }
    
    await Database.query(
      'UPDATE users SET role = ?, updated_at = NOW() WHERE id = ?',
      [role, userId]
    );
    
    const roleNames = ['User', 'Admin', 'Super Admin'];
    
    res.json({
      message: `User role updated to ${roleNames[role]}`,
      user: {
        id: user.id,
        email: user.email,
        role: role,
        role_name: roleNames[role]
      }
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({
      error: 'Failed to update user role',
      code: 'UPDATE_ROLE_ERROR'
    });
  }
});

router.get('/roles', authenticateToken, requireAdmin, (req, res) => {
  res.json({
    roles: [
      { value: 0, name: 'User', description: 'Regular user with basic permissions' },
      { value: 1, name: 'Admin', description: 'Administrator with database management permissions' },
      { value: 2, name: 'Super Admin', description: 'Super administrator with full system access' }
    ],
    current_user: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
      role_name: req.user.role === 2 ? 'Super Admin' : req.user.role === 1 ? 'Admin' : 'User'
    }
  });
});

module.exports = router;
