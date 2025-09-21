const express = require('express');
const { AuthService } = require('../middleware/auth');
const Database = require('../config/database');

const router = express.Router();

/**
 * @swagger
 * /api/auth/create-first-admin:
 *   post:
 *     summary: Создание первого администратора
 *     description: Создает первого суперадминистратора системы (только если нет других админов)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email администратора
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 description: Пароль администратора
 *               name:
 *                 type: string
 *                 description: Имя администратора
 *     responses:
 *       201:
 *         description: Администратор создан успешно
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Неверные данные
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Администраторы уже существуют
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Пользователь уже существует
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/create-first-admin', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required',
        code: 'MISSING_FIELDS'
      });
    }

    const existingAdmins = await Database.query(
      'SELECT COUNT(*) as count FROM users WHERE role >= 1'
    );

    if (existingAdmins[0].count > 0) {
      return res.status(403).json({
        error: 'Administrators already exist',
        code: 'ADMINS_EXIST'
      });
    }

    const existingUser = await Database.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (existingUser.length > 0) {
      return res.status(409).json({
        error: 'User already exists',
        code: 'USER_EXISTS'
      });
    }

    const hashedPassword = await AuthService.hashPassword(password);
    
    const result = await Database.query(`
      INSERT INTO users (email, password, name, role, created_at, updated_at)
      VALUES (?, ?, ?, 2, NOW(), NOW())
    `, [email, hashedPassword, name || null]);
    
    const userId = Number(result.insertId);
    
    const token = AuthService.generateToken({
      id: userId,
      email,
      name,
      role: 2
    });
    
    res.status(201).json({
      user: {
        id: userId,
        email,
        name,
        role: 2
      },
      token,
      message: 'First administrator created successfully'
    });
    
  } catch (error) {
    console.error('Error in POST /auth/create-first-admin:', error);
    res.status(500).json({
      error: 'Internal server error',
      code: 'REGISTRATION_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Регистрация пользователя
 *     description: Регистрирует нового пользователя в системе
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email пользователя
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 description: Пароль пользователя
 *               name:
 *                 type: string
 *                 description: Имя пользователя
 *     responses:
 *       201:
 *         description: Пользователь зарегистрирован успешно
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Неверные данные
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Пользователь уже существует
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required',
        code: 'MISSING_FIELDS'
      });
    }
    
    const existingUser = await Database.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (existingUser.length > 0) {
      return res.status(409).json({
        error: 'User already exists',
        code: 'USER_EXISTS'
      });
    }
    
    const hashedPassword = await AuthService.hashPassword(password);
    
    const result = await Database.query(`
      INSERT INTO users (email, password, name, created_at, updated_at)
      VALUES (?, ?, ?, NOW(), NOW())
    `, [email, hashedPassword, name || null]);
    
    const userId = Number(result.insertId); 
    
    const token = AuthService.generateToken({
      id: userId,
      email,
      name,
      role: 0
    });
    
    res.status(201).json({
      user: {
        id: userId,
        email,
        name,
        role: 0
      },
      token,
      message: 'User registered successfully'
    });
  } catch (error) {
    console.error('Error in POST /auth/register:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'REGISTRATION_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Вход в систему
 *     description: Аутентификация пользователя и получение JWT токена
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email пользователя
 *               password:
 *                 type: string
 *                 description: Пароль пользователя
 *     responses:
 *       200:
 *         description: Успешный вход
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Неверные данные
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Неверные учетные данные
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required',
        code: 'MISSING_FIELDS'
      });
    }
    
    const users = await Database.query(
      'SELECT id, email, password, name, role FROM users WHERE email = ?',
      [email]
    );
    
    if (users.length === 0) {
      return res.status(401).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }
    
    const user = users[0];
    
    const isValidPassword = await AuthService.comparePassword(password, user.password);
    
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }
    
    const token = AuthService.generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    });
    
    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token,
      message: 'Login successful'
    });
  } catch (error) {
    console.error('Error in POST /auth/login:', error);
    res.status(500).json({
      error: error.message || 'Internal server error',
      code: 'LOGIN_ERROR'
    });
  }
});

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Обновление токена
 *     description: Обновляет JWT токен пользователя
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 description: Текущий JWT токен
 *     responses:
 *       200:
 *         description: Токен обновлен успешно
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Неверные данные
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Пользователь не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/refresh', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({
        error: 'Token is required',
        code: 'MISSING_TOKEN'
      });
    }
    
    const decoded = AuthService.verifyToken(token);
    
    const users = await Database.query(
      'SELECT id, email, name, role FROM users WHERE id = ?',
      [decoded.id]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }
    
    const user = users[0];
    
    const newToken = AuthService.generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    });
    
    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token: newToken,
      message: 'Token refreshed successfully'
    });
  } catch (error) {
    console.error('Error in POST /auth/refresh:', error);
    res.status(401).json({
      error: 'Invalid or expired token',
      code: 'INVALID_TOKEN'
    });
  }
});

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Получить информацию о текущем пользователе
 *     description: Возвращает информацию о текущем аутентифицированном пользователе
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Информация о пользователе
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Требуется аутентификация
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Пользователь не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        error: 'Access token required',
        code: 'MISSING_TOKEN'
      });
    }
    
    const decoded = AuthService.verifyToken(token);
    
    const users = await Database.query(
      'SELECT id, email, name, role, created_at FROM users WHERE id = ?',
      [decoded.id]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }
    
    const user = users[0];
    
    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        created_at: user.created_at
      }
    });
  } catch (error) {
    console.error('Error in GET /auth/me:', error);
    res.status(401).json({
      error: 'Invalid or expired token',
      code: 'INVALID_TOKEN'
    });
  }
});

module.exports = router;
