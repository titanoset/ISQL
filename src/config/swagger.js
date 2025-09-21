const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ISQL',
      version: '0.1',
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'Уникальный идентификатор пользователя'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email пользователя'
            },
            name: {
              type: 'string',
              description: 'Имя пользователя'
            },
            role: {
              type: 'integer',
              enum: [0, 1, 2],
              description: 'Роль пользователя: 0=пользователь, 1=админ, 2=суперадмин'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'Дата создания'
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
              description: 'Дата обновления'
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            user: {
              $ref: '#/components/schemas/User'
            },
            token: {
              type: 'string',
              description: 'JWT токен для аутентификации'
            },
            message: {
              type: 'string',
              description: 'Сообщение о результате операции'
            }
          }
        },
        Database: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Название базы данных'
            },
            collation: {
              type: 'string',
              description: 'Кодировка базы данных'
            },
            charset: {
              type: 'string',
              description: 'Набор символов'
            },
            size_mb: {
              type: 'number',
              description: 'Размер базы данных в МБ'
            }
          }
        },
        Table: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Название таблицы'
            },
            type: {
              type: 'string',
              description: 'Тип таблицы'
            },
            engine: {
              type: 'string',
              description: 'Движок таблицы'
            },
            rows: {
              type: 'integer',
              description: 'Количество строк'
            },
            size_mb: {
              type: 'number',
              description: 'Размер таблицы в МБ'
            },
            created: {
              type: 'string',
              format: 'date-time',
              description: 'Дата создания'
            },
            updated: {
              type: 'string',
              format: 'date-time',
              description: 'Дата обновления'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Описание ошибки'
            },
            code: {
              type: 'string',
              description: 'Код ошибки'
            },
            details: {
              type: 'object',
              description: 'Дополнительные детали ошибки'
            }
          }
        },
        ServerMetrics: {
          type: 'object',
          properties: {
            server_info: {
              type: 'object',
              properties: {
                version: {
                  type: 'string',
                  description: 'Версия MariaDB'
                },
                port: {
                  type: 'integer',
                  description: 'Порт сервера'
                },
                datadir: {
                  type: 'string',
                  description: 'Директория данных'
                }
              }
            },
            performance: {
              type: 'object',
              properties: {
                connections: {
                  type: 'object',
                  properties: {
                    total: {
                      type: 'integer',
                      description: 'Общее количество подключений'
                    },
                    active: {
                      type: 'integer',
                      description: 'Активные подключения'
                    },
                    sleeping: {
                      type: 'integer',
                      description: 'Спящие подключения'
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: [
    './src/routes/*.js',
    './src/index.js'
  ]
};

const specs = swaggerJsdoc(options);

module.exports = specs;
