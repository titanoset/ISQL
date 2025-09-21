const express = require('express');
const CRUDService = require('../services/crudService');
const QueryBuilder = require('../services/queryBuilder');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { rlsMiddleware } = require('../middleware/rls');

const router = express.Router();

/**
 * @swagger
 * /api/tables/{tableName}:
 *   get:
 *     summary: Получить все записи из таблицы
 *     description: Возвращает все записи из указанной таблицы с поддержкой фильтрации, сортировки и пагинации
 *     tags: [Tables]
 *     parameters:
 *       - in: path
 *         name: tableName
 *         required: true
 *         schema:
 *           type: string
 *         description: Название таблицы
 *       - in: query
 *         name: database
 *         schema:
 *           type: string
 *         description: Название базы данных (опционально)
 *       - in: query
 *         name: filter
 *         schema:
 *           type: string
 *         description: SQL условие для фильтрации (например, "price > 100")
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *         description: Поле для сортировки (например, "name ASC")
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Количество записей для возврата
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *         description: Смещение для пагинации
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список записей
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                 total:
 *                   type: integer
 *                   description: Общее количество записей
 *                 limit:
 *                   type: integer
 *                   description: Лимит записей
 *                 offset:
 *                   type: integer
 *                   description: Смещение
 *       401:
 *         description: Требуется аутентификация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Таблица не найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:tableName', optionalAuth, rlsMiddleware, async (req, res) => {
  try {
    const { tableName } = req.params;
    const { database } = req.query;
    const userId = req.user?.id;
    
    const options = QueryBuilder.parseQueryParams(req.url.split('?')[1] || '');
    
    const result = await CRUDService.findAll(tableName, options, userId, database);
    
    res.json({
      data: result.data,
      count: result.count,
      table: tableName,
      database: database || 'default'
    });
  } catch (error) {
    console.error('Error in GET /:tableName:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'QUERY_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/tables/{tableName}/{id}:
 *   get:
 *     summary: Получить запись по ID
 *     description: Возвращает конкретную запись из таблицы по её ID
 *     tags: [Tables]
 *     parameters:
 *       - in: path
 *         name: tableName
 *         required: true
 *         schema:
 *           type: string
 *         description: Название таблицы
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID записи
 *       - in: query
 *         name: database
 *         schema:
 *           type: string
 *         description: Название базы данных (опционально)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Запись найдена
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   description: Данные записи
 *                 table:
 *                   type: string
 *                   description: Название таблицы
 *                 database:
 *                   type: string
 *                   description: Название базы данных
 *       401:
 *         description: Требуется аутентификация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Запись не найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:tableName/:id', optionalAuth, rlsMiddleware, async (req, res) => {
  try {
    const { tableName, id } = req.params;
    const { database } = req.query;
    const userId = req.user?.id;
    
    const result = await CRUDService.findById(tableName, id, userId, database);
    
    if (!result) {
      return res.status(404).json({
        error: 'Record not found',
        code: 'NOT_FOUND'
      });
    }
    
    res.json({
      data: result,
      table: tableName,
      database: database || 'default'
    });
  } catch (error) {
    console.error('Error in GET /:tableName/:id:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'QUERY_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/tables/{tableName}:
 *   post:
 *     summary: Создать новую запись
 *     description: Создает новую запись в указанной таблице
 *     tags: [Tables]
 *     parameters:
 *       - in: path
 *         name: tableName
 *         required: true
 *         schema:
 *           type: string
 *         description: Название таблицы
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               database:
 *                 type: string
 *                 description: Название базы данных (опционально)
 *               [field_name]:
 *                 type: string
 *                 description: Поля таблицы для создания записи
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Запись создана успешно
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   description: Созданная запись
 *                 table:
 *                   type: string
 *                   description: Название таблицы
 *                 database:
 *                   type: string
 *                   description: Название базы данных
 *                 message:
 *                   type: string
 *                   description: Сообщение об успехе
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
 */
router.post('/:tableName', authenticateToken, rlsMiddleware, async (req, res) => {
  try {
    const { tableName } = req.params;
    const { database } = req.body;
    const userId = req.user.id;
    const data = req.body;
    
    delete data.database;
    
    const result = await CRUDService.create(tableName, data, userId, database);
    
    res.status(201).json({
      data: result,
      table: tableName,
      database: database || 'default',
      message: 'Record created successfully'
    });
  } catch (error) {
    console.error('Error in POST /:tableName:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'CREATE_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/tables/{tableName}/{id}:
 *   put:
 *     summary: Обновить запись
 *     description: Полностью обновляет запись в таблице
 *     tags: [Tables]
 *     parameters:
 *       - in: path
 *         name: tableName
 *         required: true
 *         schema:
 *           type: string
 *         description: Название таблицы
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID записи
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               database:
 *                 type: string
 *                 description: Название базы данных (опционально)
 *               [field_name]:
 *                 type: string
 *                 description: Поля для обновления
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Запись обновлена успешно
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   description: Обновленная запись
 *                 table:
 *                   type: string
 *                   description: Название таблицы
 *                 database:
 *                   type: string
 *                   description: Название базы данных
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
 *       404:
 *         description: Запись не найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/:tableName/:id', authenticateToken, rlsMiddleware, async (req, res) => {
  try {
    const { tableName, id } = req.params;
    const { database } = req.body;
    const userId = req.user.id;
    const data = req.body;
    
    delete data.database;
    
    const result = await CRUDService.update(tableName, id, data, userId, database);
    
    res.json({
      data: result,
      table: tableName,
      database: database || 'default',
      message: 'Record updated successfully'
    });
  } catch (error) {
    console.error('Error in PUT /:tableName/:id:', error);
    if (error.message === 'Record not found or no changes made') {
      return res.status(404).json({
        error: 'Record not found or no changes made',
        code: 'NOT_FOUND'
      });
    }
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'UPDATE_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/tables/{tableName}/{id}:
 *   patch:
 *     summary: Частичное обновление записи
 *     description: Частично обновляет запись в таблице (только указанные поля)
 *     tags: [Tables]
 *     parameters:
 *       - in: path
 *         name: tableName
 *         required: true
 *         schema:
 *           type: string
 *         description: Название таблицы
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID записи
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               database:
 *                 type: string
 *                 description: Название базы данных (опционально)
 *               [field_name]:
 *                 type: string
 *                 description: Поля для частичного обновления
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Запись обновлена успешно
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   description: Обновленная запись
 *                 table:
 *                   type: string
 *                   description: Название таблицы
 *                 database:
 *                   type: string
 *                   description: Название базы данных
 *                 message:
 *                   type: string
 *                   description: Сообщение об успехе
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
 *       404:
 *         description: Запись не найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.patch('/:tableName/:id', authenticateToken, rlsMiddleware, async (req, res) => {
  try {
    const { tableName, id } = req.params;
    const { database } = req.body;
    const userId = req.user.id;
    const data = req.body;
    
    delete data.database;
    
    const result = await CRUDService.update(tableName, id, data, userId, database);
    
    res.json({
      data: result,
      table: tableName,
      database: database || 'default',
      message: 'Record updated successfully'
    });
  } catch (error) {
    console.error('Error in PATCH /:tableName/:id:', error);
    if (error.message === 'Record not found or no changes made') {
      return res.status(404).json({
        error: 'Record not found or no changes made',
        code: 'NOT_FOUND'
      });
    }
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'UPDATE_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/tables/{tableName}/{id}:
 *   delete:
 *     summary: Удалить запись
 *     description: Удаляет запись из таблицы по ID
 *     tags: [Tables]
 *     parameters:
 *       - in: path
 *         name: tableName
 *         required: true
 *         schema:
 *           type: string
 *         description: Название таблицы
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID записи
 *       - in: query
 *         name: database
 *         schema:
 *           type: string
 *         description: Название базы данных (опционально)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Запись удалена успешно
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   description: Сообщение об успехе
 *                 table:
 *                   type: string
 *                   description: Название таблицы
 *                 database:
 *                   type: string
 *                   description: Название базы данных
 *       401:
 *         description: Требуется аутентификация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Запись не найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/:tableName/:id', authenticateToken, rlsMiddleware, async (req, res) => {
  try {
    const { tableName, id } = req.params;
    const { database } = req.query;
    const userId = req.user.id;
    
    const result = await CRUDService.delete(tableName, id, userId, database);
    
    res.json({
      success: true,
      message: 'Record deleted successfully',
      affectedRows: result.affectedRows,
      database: database || 'default'
    });
  } catch (error) {
    console.error('Error in DELETE /:tableName/:id:', error);
    if (error.message === 'Record not found') {
      return res.status(404).json({
        error: 'Record not found',
        code: 'NOT_FOUND'
      });
    }
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'DELETE_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/tables/{tableName}/count:
 *   get:
 *     summary: Получить количество записей
 *     description: Возвращает количество записей в таблице с возможностью фильтрации
 *     tags: [Tables]
 *     parameters:
 *       - in: path
 *         name: tableName
 *         required: true
 *         schema:
 *           type: string
 *         description: Название таблицы
 *       - in: query
 *         name: database
 *         schema:
 *           type: string
 *         description: Название базы данных (опционально)
 *       - in: query
 *         name: filter.{column}
 *         schema:
 *           type: string
 *         description: Фильтр по колонке (например, filter.name=John)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Количество записей
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 count:
 *                   type: integer
 *                   description: Количество записей
 *                 table:
 *                   type: string
 *                   description: Название таблицы
 *                 database:
 *                   type: string
 *                   description: Название базы данных
 *       401:
 *         description: Требуется аутентификация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Таблица не найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:tableName/count', optionalAuth, rlsMiddleware, async (req, res) => {
  try {
    const { tableName } = req.params;
    const { database } = req.query;
    const userId = req.user?.id;
    
    const where = {};
    Object.keys(req.query).forEach(key => {
      if (key.startsWith('filter.')) {
        const column = key.replace('filter.', '');
        where[column] = req.query[key];
      }
    });
    
    const count = await CRUDService.count(tableName, where, userId, database);
    
    res.json({
      count,
      table: tableName,
      database: database || 'default'
    });
  } catch (error) {
    console.error('Error in GET /:tableName/count:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'COUNT_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/tables/{tableName}/query:
 *   post:
 *     summary: Выполнить произвольный SQL запрос
 *     description: Выполняет произвольный SQL запрос для указанной таблицы
 *     tags: [Tables]
 *     parameters:
 *       - in: path
 *         name: tableName
 *         required: true
 *         schema:
 *           type: string
 *         description: Название таблицы
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sql
 *             properties:
 *               sql:
 *                 type: string
 *                 description: SQL запрос для выполнения
 *               params:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Параметры для SQL запроса
 *               database:
 *                 type: string
 *                 description: Название базы данных (опционально)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Запрос выполнен успешно
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   description: Результат запроса
 *                 table:
 *                   type: string
 *                   description: Название таблицы
 *                 database:
 *                   type: string
 *                   description: Название базы данных
 *                 query:
 *                   type: string
 *                   description: Выполненный SQL запрос
 *       400:
 *         description: Неверный запрос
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
 */
router.post('/:tableName/query', authenticateToken, rlsMiddleware, async (req, res) => {
  try {
    const { tableName } = req.params;
    const userId = req.user.id;
    const { sql, params = [], database } = req.body;
    
    if (!sql.toLowerCase().includes(tableName.toLowerCase())) {
      return res.status(400).json({
        error: 'Query must reference the specified table',
        code: 'INVALID_QUERY'
      });
    }
    
    const result = await CRUDService.executeRawQuery(sql, params, database);
    
    res.json({
      data: result,
      table: tableName,
      database: database || 'default',
      query: sql
    });
  } catch (error) {
    console.error('Error in POST /:tableName/query:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'QUERY_ERROR'
    });
  }
});

module.exports = router;
