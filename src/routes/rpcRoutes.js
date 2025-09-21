const express = require('express');
const RPCService = require('../services/rpcService');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/rpc/{functionName}:
 *   post:
 *     summary: Выполнить RPC функцию
 *     description: Выполняет пользовательскую RPC функцию с переданными параметрами
 *     tags: [RPC]
 *     parameters:
 *       - in: path
 *         name: functionName
 *         required: true
 *         schema:
 *           type: string
 *         description: Название RPC функции
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Параметры для RPC функции
 *             properties:
 *               database:
 *                 type: string
 *                 description: Название базы данных (опционально)
 *               [param_name]:
 *                 type: string
 *                 description: Параметры функции
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Функция выполнена успешно
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               description: Результат выполнения функции
 *       400:
 *         description: Неверные параметры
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
 *         description: Доступ запрещен
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Функция не найдена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/:functionName', optionalAuth, async (req, res) => {
  try {
    const { functionName } = req.params;
    const userId = req.user?.id;
    const params = req.body;
    
    const result = await RPCService.executeFunction(functionName, params, userId);
    
    res.json(result);
  } catch (error) {
    console.error('Error in POST /rpc/:functionName:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        error: error.message,
        code: 'FUNCTION_NOT_FOUND'
      });
    }
    
    if (error.message.includes('Access denied')) {
      return res.status(403).json({
        error: error.message,
        code: 'ACCESS_DENIED'
      });
    }
    
    if (error.message.includes('Authentication required')) {
      return res.status(401).json({
        error: error.message,
        code: 'AUTH_REQUIRED'
      });
    }
    
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'RPC_ERROR'
    });
  }
});

router.get('/', optionalAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    const functions = await RPCService.listFunctions(userId);
    
    res.json({
      functions,
      count: functions.length
    });
  } catch (error) {
    console.error('Error in GET /rpc:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'LIST_FUNCTIONS_ERROR'
    });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      function_name,
      function_type,
      function_body,
      description,
      requires_auth = true
    } = req.body;
    
    if (!function_name || !function_type || !function_body) {
      return res.status(400).json({
        error: 'function_name, function_type, and function_body are required',
        code: 'MISSING_PARAMETERS'
      });
    }
    
    const result = await RPCService.createFunction(
      function_name,
      function_type,
      function_body,
      {
        description,
        requires_auth,
        created_by: userId
      }
    );
    
    res.status(201).json({
      success: true,
      function_name: result.function_name,
      message: 'RPC function created successfully'
    });
  } catch (error) {
    console.error('Error in POST /rpc:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'CREATE_FUNCTION_ERROR'
    });
  }
});

router.delete('/:functionName', authenticateToken, async (req, res) => {
  try {
    const { functionName } = req.params;
    const userId = req.user.id;
    
    const result = await RPCService.deleteFunction(functionName, userId);
    
    res.json({
      success: true,
      function_name: result.function_name,
      message: 'RPC function deleted successfully'
    });
  } catch (error) {
    console.error('Error in DELETE /rpc/:functionName:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        error: error.message,
        code: 'FUNCTION_NOT_FOUND'
      });
    }
    
    if (error.message.includes('Access denied')) {
      return res.status(403).json({
        error: error.message,
        code: 'ACCESS_DENIED'
      });
    }
    
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'DELETE_FUNCTION_ERROR'
    });
  }
});

router.get('/:functionName', optionalAuth, async (req, res) => {
  try {
    const { functionName } = req.params;
    const userId = req.user?.id;
    
    const functions = await RPCService.listFunctions(userId);
    const functionInfo = functions.find(f => f.function_name === functionName);
    
    if (!functionInfo) {
      return res.status(404).json({
        error: 'RPC function not found',
        code: 'FUNCTION_NOT_FOUND'
      });
    }
    
    res.json({
      function: functionInfo
    });
  } catch (error) {
    console.error('Error in GET /rpc/:functionName:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'GET_FUNCTION_ERROR'
    });
  }
});

module.exports = router;
