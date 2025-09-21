# Полная документация ISQL API

Этот документ содержит всю документацию по ISQL API в одном файле: роуты, query параметры, переменные окружения и примеры использования.

## 📋 Содержание

1. [🔐 Аутентификация](#-аутентификация-authentication)
2. [📊 Работа с таблицами](#-работа-с-таблицами-tables)
3. [⚡ RPC функции](#-rpc-функции)
4. [🛠️ Администрирование](#️-администрирование-administration)
5. [📊 Мониторинг](#-мониторинг)
6. [💾 Резервное копирование](#-резервное-копирование)
7. [🔧 Управление сервером](#-управление-сервером)
8. [📋 Системные эндпоинты](#-системные-эндпоинты)
9. [🔍 Query параметры](#-query-параметры)
10. [🔧 Переменные окружения](#-переменные-окружения)
11. [🚀 Примеры использования](#-примеры-использования)

---

## 🔐 Аутентификация (Authentication)

### POST /api/auth/create-first-admin
**Создание первого суперадминистратора системы**

**Body:**
```json
{
  "email": "string (required, email format)",
  "password": "string (required, min 6 chars)",
  "name": "string (optional)"
}
```

**Пример:**
```bash
curl -X POST http://localhost:3000/api/auth/create-first-admin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "securepassword123",
    "name": "Super Admin"
  }'
```

**Ответы:** `201` - Успех, `400` - Неверные данные, `403` - Админы уже есть, `409` - Пользователь существует

---

### POST /api/auth/register
**Регистрация нового пользователя**

**Body:**
```json
{
  "email": "string (required, email format)",
  "password": "string (required, min 6 chars)",
  "name": "string (optional)"
}
```

**Пример:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

**Ответы:** `201` - Успех, `400` - Неверные данные, `409` - Пользователь существует

---

### POST /api/auth/login
**Вход в систему**

**Body:**
```json
{
  "email": "string (required, email format)",
  "password": "string (required)"
}
```

**Пример:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**Ответы:** `200` - Успех, `400` - Неверные данные, `401` - Неверные учетные данные

---

### POST /api/auth/refresh
**Обновление JWT токена**

**Body:**
```json
{
  "token": "string (required, JWT token)"
}
```

**Пример:**
```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }'
```

**Ответы:** `200` - Успех, `400` - Неверные данные, `404` - Пользователь не найден

---

### GET /api/auth/me
**Получение информации о текущем пользователе**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Пример:**
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     "http://localhost:3000/api/auth/me"
```

**Ответы:** `200` - Информация о пользователе, `401` - Требуется аутентификация, `404` - Пользователь не найден

---

## 📊 Работа с таблицами (Tables)

### GET /api/tables/{tableName}
**Получить все записи из таблицы с поддержкой фильтрации, сортировки и пагинации**

**Query параметры:**
- `database` (string, optional) - Название базы данных
- `filter` (string, optional) - SQL условие для фильтрации
- `sort` (string, optional) - Поле для сортировки
- `limit` (integer, optional) - Количество записей для возврата
- `offset` (integer, optional) - Смещение для пагинации
- `select` (string, optional) - Поля для выборки (через запятую)

**Headers:** `Authorization: Bearer <JWT_TOKEN>` (optional)

**Примеры:**
```bash
# Все записи
curl "http://localhost:3000/api/tables/products"

# С фильтрацией
curl "http://localhost:3000/api/tables/products?filter=price > 100"

# С сортировкой
curl "http://localhost:3000/api/tables/products?sort=name ASC"

# С пагинацией
curl "http://localhost:3000/api/tables/products?limit=10&offset=20"

# С выборкой полей
curl "http://localhost:3000/api/tables/products?select=id,name,price"

# В конкретной базе данных
curl "http://localhost:3000/api/tables/products?database=my_shop"

# Комбинированный запрос
curl "http://localhost:3000/api/tables/products?database=my_shop&filter=price > 50&sort=name ASC&limit=5&select=id,name,price"
```

**Ответы:** `200` - Список записей, `401` - Требуется аутентификация, `404` - Таблица не найдена

---

### GET /api/tables/{tableName}/{id}
**Получить конкретную запись по ID**

**Query параметры:**
- `database` (string, optional) - Название базы данных

**Headers:** `Authorization: Bearer <JWT_TOKEN>` (optional)

**Примеры:**
```bash
# Получить запись по ID
curl "http://localhost:3000/api/tables/products/123"

# В конкретной базе данных
curl "http://localhost:3000/api/tables/products/123?database=my_shop"
```

**Ответы:** `200` - Запись найдена, `401` - Требуется аутентификация, `404` - Запись не найдена

---

### POST /api/tables/{tableName}
**Создать новую запись в таблице**

**Body:**
```json
{
  "database": "string (optional)",
  "[field_name]": "value (required fields vary by table)"
}
```

**Headers:** `Authorization: Bearer <JWT_TOKEN>` (required), `Content-Type: application/json`

**Примеры:**
```bash
# Создать продукт
curl -X POST http://localhost:3000/api/tables/products \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "iPhone 15",
    "price": 999.99,
    "category": "electronics"
  }'

# В конкретной базе данных
curl -X POST http://localhost:3000/api/tables/products \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "database": "my_shop",
    "name": "iPhone 15",
    "price": 999.99,
    "category": "electronics"
  }'
```

**Ответы:** `201` - Запись создана, `400` - Неверные данные, `401` - Требуется аутентификация

---

### PUT /api/tables/{tableName}/{id}
**Полностью обновить запись**

**Body:**
```json
{
  "database": "string (optional)",
  "[field_name]": "value (all fields to update)"
}
```

**Headers:** `Authorization: Bearer <JWT_TOKEN>` (required), `Content-Type: application/json`

**Пример:**
```bash
curl -X PUT http://localhost:3000/api/tables/products/123 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "iPhone 15 Pro",
    "price": 1099.99,
    "category": "electronics"
  }'
```

**Ответы:** `200` - Запись обновлена, `400` - Неверные данные, `401` - Требуется аутентификация, `404` - Запись не найдена

---

### PATCH /api/tables/{tableName}/{id}
**Частично обновить запись**

**Body:**
```json
{
  "database": "string (optional)",
  "[field_name]": "value (only fields to update)"
}
```

**Headers:** `Authorization: Bearer <JWT_TOKEN>` (required), `Content-Type: application/json`

**Пример:**
```bash
curl -X PATCH http://localhost:3000/api/tables/products/123 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "price": 899.99
  }'
```

**Ответы:** `200` - Запись обновлена, `400` - Неверные данные, `401` - Требуется аутентификация, `404` - Запись не найдена

---

### DELETE /api/tables/{tableName}/{id}
**Удалить запись по ID**

**Query параметры:**
- `database` (string, optional) - Название базы данных

**Headers:** `Authorization: Bearer <JWT_TOKEN>` (required)

**Примеры:**
```bash
# Удалить продукт
curl -X DELETE "http://localhost:3000/api/tables/products/123" \
  -H "Authorization: Bearer YOUR_TOKEN"

# В конкретной базе данных
curl -X DELETE "http://localhost:3000/api/tables/products/123?database=my_shop" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Ответы:** `200` - Запись удалена, `401` - Требуется аутентификация, `404` - Запись не найдена

---

### GET /api/tables/{tableName}/count
**Получить количество записей в таблице**

**Query параметры:**
- `database` (string, optional) - Название базы данных
- `filter.{column}` (string, optional) - Фильтр по колонке

**Headers:** `Authorization: Bearer <JWT_TOKEN>` (optional)

**Примеры:**
```bash
# Общее количество записей
curl "http://localhost:3000/api/tables/products/count"

# В конкретной базе данных
curl "http://localhost:3000/api/tables/products/count?database=my_shop"

# С фильтрацией
curl "http://localhost:3000/api/tables/products/count?filter.price=100"
curl "http://localhost:3000/api/tables/products/count?filter.category=electronics"

# Комбинированные фильтры
curl "http://localhost:3000/api/tables/products/count?database=my_shop&filter.price=100&filter.category=electronics"
```

**Ответы:** `200` - Количество записей, `401` - Требуется аутентификация, `404` - Таблица не найдена

---

### POST /api/tables/{tableName}/query
**Выполнить произвольный SQL запрос**

**Body:**
```json
{
  "sql": "string (required, SQL query)",
  "params": "array (optional, query parameters)",
  "database": "string (optional)"
}
```

**Headers:** `Authorization: Bearer <JWT_TOKEN>` (required), `Content-Type: application/json`

**Примеры:**
```bash
# Простой запрос
curl -X POST http://localhost:3000/api/tables/products/query \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sql": "SELECT * FROM products WHERE price > ?",
    "params": [100]
  }'

# Сложный запрос с JOIN
curl -X POST http://localhost:3000/api/tables/products/query \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sql": "SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.price BETWEEN ? AND ?",
    "params": [50, 500],
    "database": "my_shop"
  }'
```

**Ответы:** `200` - Запрос выполнен, `400` - Неверный запрос, `401` - Требуется аутентификация

---

## ⚡ RPC функции

### POST /api/rpc/{functionName}
**Выполнить пользовательскую RPC функцию**

**Body:**
```json
{
  "database": "string (optional)",
  "[param_name]": "value (parameters for function)"
}
```

**Headers:** `Authorization: Bearer <JWT_TOKEN>` (optional), `Content-Type: application/json`

**Примеры:**
```bash
# Выполнить RPC функцию
curl -X POST http://localhost:3000/api/rpc/calculate_total \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": 123,
    "include_tax": true
  }'

# В конкретной базе данных
curl -X POST http://localhost:3000/api/rpc/get_user_stats \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "database": "analytics_db",
    "user_id": 456,
    "date_from": "2024-01-01",
    "date_to": "2024-01-31"
  }'
```

**Ответы:** `200` - Функция выполнена, `400` - Неверные параметры, `401` - Требуется аутентификация, `403` - Доступ запрещен, `404` - Функция не найдена

---

## 🛠️ Администрирование (Administration)

### GET /api/admin/databases
**Получить список всех баз данных**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/databases"
```

**Ответы:** `200` - Список баз данных, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

### POST /api/admin/databases
**Создать новую базу данных**

**Body:**
```json
{
  "name": "string (required)",
  "charset": "string (optional, default: utf8mb4)",
  "collation": "string (optional, default: utf8mb4_unicode_ci)"
}
```

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role), `Content-Type: application/json`

**Примеры:**
```bash
# Создать базу данных
curl -X POST http://localhost:3000/api/admin/databases \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "my_new_database"
  }'

# С настройками кодировки
curl -X POST http://localhost:3000/api/admin/databases \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "analytics_db",
    "charset": "utf8mb4",
    "collation": "utf8mb4_unicode_ci"
  }'
```

**Ответы:** `201` - База данных создана, `400` - Неверные данные, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

### DELETE /api/admin/databases/{name}
**Удалить базу данных**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -X DELETE "http://localhost:3000/api/admin/databases/old_database" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Ответы:** `200` - База данных удалена, `401` - Требуется аутентификация, `403` - Недостаточно прав, `404` - База данных не найдена

---

### GET /api/admin/databases/{name}
**Получить информацию о базе данных**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/databases/my_database"
```

**Ответы:** `200` - Информация о базе данных, `401` - Требуется аутентификация, `403` - Недостаточно прав, `404` - База данных не найдена

---

### GET /api/admin/databases/{name}/tables
**Получить список таблиц в базе данных**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/databases/my_database/tables"
```

**Ответы:** `200` - Список таблиц, `401` - Требуется аутентификация, `403` - Недостаточно прав, `404` - База данных не найдена

---

## 👥 Управление пользователями

### GET /api/admin/users
**Получить список пользователей MariaDB**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/users"
```

**Ответы:** `200` - Список пользователей, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

### POST /api/admin/users
**Создать нового пользователя MariaDB**

**Body:**
```json
{
  "username": "string (required)",
  "host": "string (required)",
  "password": "string (required)",
  "privileges": "array (optional)"
}
```

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role), `Content-Type: application/json`

**Примеры:**
```bash
# Создать пользователя
curl -X POST http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "host": "localhost",
    "password": "securepassword123"
  }'

# С привилегиями
curl -X POST http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "app_user",
    "host": "%",
    "password": "apppassword123",
    "privileges": ["SELECT", "INSERT", "UPDATE"]
  }'
```

**Ответы:** `201` - Пользователь создан, `400` - Неверные данные, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

### DELETE /api/admin/users/{username}/{host}
**Удалить пользователя MariaDB**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -X DELETE "http://localhost:3000/api/admin/users/olduser/localhost" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Ответы:** `200` - Пользователь удален, `401` - Требуется аутентификация, `403` - Недостаточно прав, `404` - Пользователь не найден

---

### PATCH /api/admin/users/{userId}/role
**Изменить роль пользователя системы**

**Body:**
```json
{
  "role": "integer (required, 0=user, 1=admin, 2=super_admin)"
}
```

**Headers:** `Authorization: Bearer <SUPER_ADMIN_TOKEN>` (required, super_admin role), `Content-Type: application/json`

**Примеры:**
```bash
# Назначить роль администратора
curl -X PATCH http://localhost:3000/api/admin/users/123/role \
  -H "Authorization: Bearer SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": 1
  }'

# Назначить роль суперадминистратора
curl -X PATCH http://localhost:3000/api/admin/users/123/role \
  -H "Authorization: Bearer SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": 2
  }'
```

**Ответы:** `200` - Роль изменена, `400` - Неверные данные, `401` - Требуется аутентификация, `403` - Недостаточно прав, `404` - Пользователь не найден

---

### GET /api/admin/roles
**Получить список доступных ролей**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/roles"
```

**Ответы:** `200` - Список ролей, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

## 📊 Мониторинг

### GET /api/admin/monitoring/server
**Получить метрики сервера MariaDB**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/monitoring/server"
```

**Ответы:** `200` - Метрики сервера, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

### GET /api/admin/monitoring/databases/{name}
**Получить метрики конкретной базы данных**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/monitoring/databases/my_database"
```

**Ответы:** `200` - Метрики базы данных, `401` - Требуется аутентификация, `403` - Недостаточно прав, `404` - База данных не найдена

---

### GET /api/admin/monitoring/slow-queries
**Получить список медленных запросов**

**Query параметры:**
- `limit` (integer, optional) - Количество запросов для возврата

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Примеры:**
```bash
# Получить медленные запросы
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/monitoring/slow-queries"

# С лимитом
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/monitoring/slow-queries?limit=10"
```

**Ответы:** `200` - Список медленных запросов, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

### GET /api/admin/monitoring/connections
**Получить информацию о подключениях**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/monitoring/connections"
```

**Ответы:** `200` - Информация о подключениях, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

## 💾 Резервное копирование

### POST /api/admin/backups
**Создать резервную копию базы данных**

**Body:**
```json
{
  "database": "string (required)",
  "filename": "string (optional)",
  "compress": "boolean (optional, default: true)"
}
```

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role), `Content-Type: application/json`

**Примеры:**
```bash
# Создать бэкап
curl -X POST http://localhost:3000/api/admin/backups \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "database": "my_database"
  }'

# С настройками
curl -X POST http://localhost:3000/api/admin/backups \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "database": "my_database",
    "filename": "backup_2024_01_15.sql",
    "compress": true
  }'
```

**Ответы:** `201` - Бэкап создан, `400` - Неверные данные, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

### GET /api/admin/backups
**Получить список резервных копий**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/backups"
```

**Ответы:** `200` - Список бэкапов, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

### POST /api/admin/backups/restore
**Восстановить базу данных из резервной копии**

**Body:**
```json
{
  "backup_file": "string (required)",
  "database": "string (required)"
}
```

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role), `Content-Type: application/json`

**Пример:**
```bash
curl -X POST http://localhost:3000/api/admin/backups/restore \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "backup_file": "backup_2024_01_15.sql",
    "database": "restored_database"
  }'
```

**Ответы:** `200` - База данных восстановлена, `400` - Неверные данные, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

## 🔧 Управление сервером

### GET /api/admin/server/info
**Получить информацию о сервере MariaDB**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/server/info"
```

**Ответы:** `200` - Информация о сервере, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

### GET /api/admin/server/config
**Получить конфигурацию сервера**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     "http://localhost:3000/api/admin/server/config"
```

**Ответы:** `200` - Конфигурация сервера, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

### POST /api/admin/server/flush-logs
**Очистить логи сервера**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -X POST "http://localhost:3000/api/admin/server/flush-logs" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Ответы:** `200` - Логи очищены, `401` - Требуется аутентификация, `403` - Недостаточно прав

---

### POST /api/admin/tables/{database}/{table}/optimize
**Оптимизировать таблицу**

**Headers:** `Authorization: Bearer <ADMIN_TOKEN>` (required, admin role)

**Пример:**
```bash
curl -X POST "http://localhost:3000/api/admin/tables/my_database/products/optimize" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Ответы:** `200` - Таблица оптимизирована, `401` - Требуется аутентификация, `403` - Недостаточно прав, `404` - Таблица не найдена

---

## 📋 Системные эндпоинты

### GET /
**Главная страница API**

**Пример:**
```bash
curl "http://localhost:3000/"
```

**Ответы:** `200` - Информация об API

---

### GET /health
**Проверка состояния сервера**

**Пример:**
```bash
curl "http://localhost:3000/health"
```

**Ответы:** `200` - Сервер работает

---

### GET /routes
**Подробная документация всех роутов**

**Пример:**
```bash
curl "http://localhost:3000/routes"
```

**Ответы:** `200` - Документация роутов

---

### GET /api-docs
**Swagger UI документация**

**Пример:**
```bash
# Открыть в браузере
http://localhost:3000/api-docs
```

**Ответы:** `200` - Swagger UI интерфейс

---

## 🔍 Query параметры

### Основные параметры для таблиц:

#### **Фильтрация:**
```bash
# Простые условия
GET /api/tables/products?filter=price > 100
GET /api/tables/products?filter=name LIKE '%iPhone%'
GET /api/tables/products?filter=category = 'electronics'

# Сложные условия
GET /api/tables/products?filter=price BETWEEN 50 AND 500
GET /api/tables/products?filter=name LIKE '%iPhone%' AND price > 500
GET /api/tables/products?filter=created_at >= '2024-01-01'

# С NULL значениями
GET /api/tables/products?filter=description IS NOT NULL
GET /api/tables/products?filter=deleted_at IS NULL

# Логические операторы
GET /api/tables/products?filter=price > 100 AND category = 'electronics'
GET /api/tables/products?filter=category = 'electronics' OR category = 'books'
GET /api/tables/products?filter=NOT category = 'electronics'

# Операторы для строк
GET /api/tables/products?filter=name LIKE '%iPhone%'
GET /api/tables/products?filter=name REGEXP '^iPhone'

# Операторы для дат
GET /api/tables/products?filter=created_at >= '2024-01-01'
GET /api/tables/products?filter=YEAR(created_at) = 2024
```

#### **Сортировка:**
```bash
# По одному полю
GET /api/tables/products?sort=name ASC
GET /api/tables/products?sort=price DESC

# По нескольким полям
GET /api/tables/products?sort=category ASC, price DESC
GET /api/tables/products?sort=name ASC, created_at DESC
```

#### **Выборка полей:**
```bash
# Конкретные поля
GET /api/tables/products?select=id,name,price
GET /api/tables/products?select=id,name,price,category

# Агрегатные функции
GET /api/tables/products?select=COUNT(*) as total
GET /api/tables/products?select=AVG(price) as avg_price
GET /api/tables/products?select=MAX(price) as max_price
```

#### **Пагинация:**
```bash
# Базовая пагинация
GET /api/tables/products?limit=10&offset=0
GET /api/tables/products?limit=10&offset=10

# Комбинированная пагинация
GET /api/tables/products?filter=price > 100&sort=name ASC&limit=10&offset=0
```

#### **Комбинированные запросы:**
```bash
# Полный пример
GET /api/tables/products?database=my_shop&filter=price BETWEEN 50 AND 500&sort=name ASC&limit=20&offset=0&select=id,name,price,category

# Поиск товаров
GET /api/tables/products?database=my_shop&filter=category = 'electronics' AND price > 100&sort=price ASC&limit=10&select=id,name,price
```

---

## 🔧 Переменные окружения

### Основные настройки:

```bash
# Сервер
PORT=3000
NODE_ENV=development
HOST=localhost

# База данных
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=isql_db
DB_POOL_MAX=10
DB_POOL_MIN=2

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=24h
JWT_ALGORITHM=HS256

# Безопасность
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
CORS_ORIGIN=http://localhost:3000
HELMET_ENABLED=true

# Логирование
LOG_LEVEL=info
LOG_FILE=logs/app.log
LOG_FORMAT=json

# Резервное копирование
BACKUP_DIR=./backups
BACKUP_RETENTION_DAYS=30
BACKUP_COMPRESS=true

# Мониторинг
MONITORING_ENABLED=true
METRICS_RETENTION_DAYS=7
SLOW_QUERY_THRESHOLD=1000

# RLS
RLS_ENABLED=true
RLS_STRICT_MODE=false

# RPC
RPC_ENABLED=true
RPC_TIMEOUT=30000

# Кэширование
CACHE_ENABLED=true
CACHE_TTL=3600
CACHE_MAX_SIZE=1000
```

### Примеры конфигурации:

#### **Development:**
```bash
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=dev_password
JWT_SECRET=dev_secret_key
LOG_LEVEL=debug
CORS_ORIGIN=http://localhost:3000
```

#### **Production:**
```bash
NODE_ENV=production
PORT=3000
DB_HOST=production-db-host
DB_USER=isql_user
DB_PASSWORD=super_secure_password
JWT_SECRET=super_secure_jwt_secret
LOG_LEVEL=info
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_ENABLED=true
HELMET_ENABLED=true
```

---

## 🚀 Примеры использования

### Полный цикл работы с API:

#### **1. Создание первого администратора:**
```bash
curl -X POST http://localhost:3000/api/auth/create-first-admin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123",
    "name": "Admin"
  }'
```

#### **2. Вход в систему:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

#### **3. Создание базы данных:**
```bash
curl -X POST http://localhost:3000/api/admin/databases \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "my_shop"
  }'
```

#### **4. Создание таблицы (через SQL):**
```bash
curl -X POST http://localhost:3000/api/admin/databases/my_shop/execute \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "CREATE TABLE products (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(255), price DECIMAL(10,2))"
  }'
```

#### **5. Добавление данных:**
```bash
curl -X POST http://localhost:3000/api/tables/products \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "database": "my_shop",
    "name": "iPhone 15",
    "price": 999.99
  }'
```

#### **6. Получение данных:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
     "http://localhost:3000/api/tables/products?database=my_shop"
```

---

## 🔑 Коды ошибок

| Код | Описание |
|-----|----------|
| `MISSING_TOKEN` | Отсутствует JWT токен |
| `INVALID_TOKEN` | Неверный или истекший токен |
| `ACCESS_DENIED` | Недостаточно прав доступа |
| `NOT_FOUND` | Ресурс не найден |
| `VALIDATION_ERROR` | Ошибка валидации данных |
| `QUERY_ERROR` | Ошибка выполнения SQL запроса |
| `CREATE_ERROR` | Ошибка создания ресурса |
| `UPDATE_ERROR` | Ошибка обновления ресурса |
| `DELETE_ERROR` | Ошибка удаления ресурса |
| `FUNCTION_NOT_FOUND` | RPC функция не найдена |
| `MISSING_NAME` | Отсутствует обязательное поле name |
| `MISSING_PRIVILEGES` | Отсутствуют привилегии |
| `INVALID_QUERY` | Неверный SQL запрос |

---

## 📚 Дополнительные ресурсы

- **Swagger UI:** http://localhost:3000/api-docs
- **Документация роутов:** http://localhost:3000/routes
- **Health Check:** http://localhost:3000/health
- **Главная страница:** http://localhost:3000/

---

*Этот документ содержит полную документацию по ISQL API. Для получения актуальной информации всегда обращайтесь к Swagger UI или эндпоинту `/routes`.*
