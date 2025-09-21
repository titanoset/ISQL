# ISQL - SQL Management Platform

## ✨ Основные возможности

### 🔐 **Безопасность и аутентификация**
- **JWT аутентификация** - безопасная система авторизации
- **Row Level Security (RLS)** - автоматическая безопасность на уровне строк
- **Управление пользователями** - создание, права, безопасность
- <span style="color:red;">TODO:</span> **Валидация данных** - встроенная проверка входных данных

### 🗄️ **Управление базами данных**
- **CRUD операции** - Create, Read, Update, Delete для всех таблиц
- <span style="color:red;">TODO:</span> **SQL-полнота** - фильтрация, сортировка, join'ы через REST
- **Автоматическое API** - без кода для всех таблиц
- <span style="color:red;">TODO:</span> **Управление БД** - создание, удаление, мониторинг баз данных
- <span style="color:red;">TODO:</span> **RPC функции** - кастомная бизнес-логика

### 📊 **Мониторинг и администрирование**
- <span style="color:red;">TODO:</span> **Мониторинг сервера** - метрики, производительность, логи
- <span style="color:red;">TODO:</span> **Управление сервером** - полное администрирование MariaDB
- <span style="color:red;">TODO:</span> **Бэкапы** - создание, восстановление, планирование
- <span style="color:red;">TODO:</span> **Обработка ошибок** - детальная информация об ошибках

### 🎨 **Современный интерфейс**
- **React Frontend** - современный веб-интерфейс
- **Темная тема** - поддержка светлой и темной темы
- **Адаптивный дизайн** - работает на всех устройствах
- **Real-time обновления** - живые данные мониторинга

## 🚀 Быстрый старт

### 1️⃣ **Клонирование и установка**
```bash
git clone https://github.com/titanoset/ISQL
cd ISQL
npm install
```

### 2️⃣ **Настройка окружения**
```bash
# Скопируйте файл конфигурации
cp env.example .env

# Отредактируйте настройки базы данных
nano .env
```

**Пример конфигурации:**
```env
# База данных
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=isql_db

# JWT настройки
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h

# Сервер
PORT=3001
NODE_ENV=development

# Frontend
REACT_APP_API_URL=http://localhost:3001/api
```

### 3️⃣ **Запуск приложения**

#### 🛠️ **Режим разработки (рекомендуется)**
```bash
# Автоматическая установка зависимостей и инициализация БД
npm run postinstall

# Запуск backend и frontend одновременно
npm run start:backend    # Backend на порту 3001
npm run start:frontend   # Frontend на порту 3000
```

#### 🚀 **Продакшн режим**
```bash
# Сборка и запуск в продакшн режиме
npm run start:prod
```

### 4️⃣ **Доступ к приложению**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Swagger UI**: http://localhost:3001/api-docs

## 🏗️ Архитектура проекта

```
ISQL/
├── 📁 src/                    # Backend (Node.js + Express)
│   ├── 📁 config/             # Конфигурация БД и Swagger
│   ├── 📁 middleware/         # Middleware (auth, validation, RLS)
│   ├── 📁 routes/            # API маршруты
│   ├── 📁 services/          # Бизнес-логика
│   └── 📁 utils/             # Утилиты
├── 📁 frontend/              # Frontend (React)
│   ├── 📁 src/
│   │   ├── 📁 components/    # React компоненты
│   │   ├── 📁 pages/         # Страницы приложения
│   │   ├── 📁 services/      # API клиент
│   │   └── 📁 utils/         # Утилиты
│   └── 📁 public/            # Статические файлы
├── 📁 database/              # SQL схемы
├── 📁 scripts/               # Скрипты инициализации
└── 📄 package.json          # Конфигурация проекта
```

### 🔄 **Поток данных**
```
Frontend (React) ←→ REST API ←→ MariaDB
     ↓                ↓           ↓
  UI Components   Express.js   Database
     ↓                ↓           ↓
  State Mgmt     Middleware    Tables
```

## 🎯 Основные компоненты

### **Backend (Node.js + Express)**
- **Authentication** - JWT токены и безопасность
- **CRUD Service** - автоматические операции с данными
- **RLS Middleware** - Row Level Security
- **Database Manager** - управление БД
- **Monitoring Service** - метрики и мониторинг
- **Backup Manager** - создание и восстановление бэкапов

### **Frontend (React)**
- **Dashboard** - главная панель с метриками
- **Database Management** - управление базами данных
- **SQL Editor** - редактор SQL запросов
- **Monitoring** - мониторинг сервера в реальном времени
- **Backup Management** - управление бэкапами
- **User Management** - управление пользователями

## 🔧 API Endpoints

### Аутентификация

#### Регистрация
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

#### Вход
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Получить информацию о пользователе
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Работа с таблицами

#### Получить все записи
```http
GET /api/tables/products?database=my_database
Authorization: Bearer <token>
```

#### Получить записи с фильтрацией
```http
GET /api/tables/products?database=my_database&filter.name=like:Laptop&filter.price=gt:500&order=price.desc&limit=10
Authorization: Bearer <token>
```

#### Получить запись по ID
```http
GET /api/tables/products/1?database=my_database
Authorization: Bearer <token>
```

#### Создать запись
```http
POST /api/tables/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "database": "my_database",
  "name": "New Product",
  "description": "Product description",
  "price": 99.99,
  "category_id": 1,
  "stock_quantity": 10
}
```

#### Обновить запись
```http
PUT /api/tables/products/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "database": "my_database",
  "name": "Updated Product",
  "price": 149.99
}
```

#### Удалить запись
```http
DELETE /api/tables/products/1?database=my_database
Authorization: Bearer <token>
```

#### Получить количество записей
```http
GET /api/tables/products/count?database=my_database&filter.category_id=1
Authorization: Bearer <token>
```

#### Выполнить SQL запрос
```http
POST /api/tables/products/query
Authorization: Bearer <token>
Content-Type: application/json

{
  "database": "my_database",
  "sql": "SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.price > ?",
  "params": [100]
}
```

### RPC функции

#### Выполнить RPC функцию
```http
POST /api/rpc/get_user_products
Authorization: Bearer <token>
Content-Type: application/json

{
  "user_id": 1
}
```

#### Получить список RPC функций
```http
GET /api/rpc
Authorization: Bearer <token>
```

#### Создать RPC функцию
```http
POST /api/rpc
Authorization: Bearer <token>
Content-Type: application/json

{
  "function_name": "calculate_total",
  "function_type": "sql",
  "function_body": "SELECT SUM(price * quantity) as total FROM order_items WHERE order_id = {order_id}",
  "description": "Calculate total for order",
  "requires_auth": true
}
```

### Администрирование сервера

#### Управление базами данных
```http
# Получить список всех баз данных
GET /api/admin/databases
Authorization: Bearer <token>

# Создать новую базу данных
POST /api/admin/databases
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "new_database",
  "charset": "utf8mb4",
  "collation": "utf8mb4_unicode_ci"
}

# Удалить базу данных
DELETE /api/admin/databases/database_name
Authorization: Bearer <token>

# Получить информацию о базе данных
GET /api/admin/databases/database_name
Authorization: Bearer <token>
```

#### Управление пользователями
```http
# Получить список пользователей
GET /api/admin/users
Authorization: Bearer <token>

# Создать нового пользователя
POST /api/admin/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "username": "new_user",
  "host": "localhost",
  "password": "secure_password",
  "options": {
    "requireSSL": true,
    "maxConnections": 10
  }
}

# Предоставить права пользователю
POST /api/admin/users/username/localhost/privileges
Authorization: Bearer <token>
Content-Type: application/json

{
  "privileges": ["SELECT", "INSERT", "UPDATE"],
  "database": "database_name",
  "table": "*"
}
```

#### Мониторинг сервера
```http
# Получить метрики сервера
GET /api/admin/monitoring/server
Authorization: Bearer <token>

# Получить метрики базы данных
GET /api/admin/monitoring/databases/database_name
Authorization: Bearer <token>

# Получить медленные запросы
GET /api/admin/monitoring/slow-queries?limit=10
Authorization: Bearer <token>

# Получить статистику соединений
GET /api/admin/monitoring/connections
Authorization: Bearer <token>
```

#### Бэкапы и восстановление
```http
# Создать бэкап базы данных
POST /api/admin/backups
Authorization: Bearer <token>
Content-Type: application/json

{
  "database": "database_name",
  "options": {
    "outputPath": "./backups",
    "compress": true,
    "includeData": true
  }
}

# Получить список бэкапов
GET /api/admin/backups?path=./backups
Authorization: Bearer <token>

# Восстановить из бэкапа
POST /api/admin/backups/restore
Authorization: Bearer <token>
Content-Type: application/json

{
  "database": "database_name",
  "backupPath": "./backups/backup_file.sql",
  "options": {
    "createDatabase": true,
    "dropDatabase": false
  }
}
```

#### Администрирование сервера
```http
# Получить информацию о сервере
GET /api/admin/server/info
Authorization: Bearer <token>

# Получить конфигурацию сервера
GET /api/admin/server/config
Authorization: Bearer <token>

# Изменить конфигурацию сервера
POST /api/admin/server/config
Authorization: Bearer <token>
Content-Type: application/json

{
  "variable": "max_connections",
  "value": "200",
  "scope": "GLOBAL"
}

# Очистить логи
POST /api/admin/server/flush-logs
Authorization: Bearer <token>

# Оптимизировать таблицу
POST /api/admin/tables/database_name/table_name/optimize
Authorization: Bearer <token>

# Выполнить произвольный SQL
POST /api/admin/sql
Authorization: Bearer <token>
Content-Type: application/json

{
  "query": "SHOW PROCESSLIST",
  "database": "database_name"
}
```

## 🗄️ Работа с динамическими базами данных

Теперь API поддерживает работу с любыми базами данных на сервере MariaDB. Вы можете указывать базу данных в запросах:

### Query параметры
```http
# Для GET запросов используйте query параметр
GET /api/tables/products?database=my_database
GET /api/tables/products?database=my_database&filter.price=gt:100
```

### Body параметры
```http
# Для POST/PUT/PATCH запросов используйте поле database в body
POST /api/tables/products
{
  "database": "my_database",
  "name": "Product Name",
  "price": 99.99
}
```

### Примеры использования
```bash
# Получить данные из конкретной базы
curl -H "Authorization: Bearer TOKEN" \
     "http://localhost:3000/api/tables/products?database=ecommerce_db"

# Создать запись в конкретной базе
curl -X POST http://localhost:3000/api/tables/products \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "database": "ecommerce_db",
    "name": "New Product",
    "price": 99.99
  }'

# Выполнить SQL в конкретной базе
curl -X POST http://localhost:3000/api/tables/products/query \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "database": "ecommerce_db",
    "sql": "SELECT * FROM products WHERE price > ?",
    "params": [50]
  }'
```

## 🔒 Row Level Security (RLS)

RLS автоматически применяет политики безопасности к запросам. Политики определяются в таблице `rls_policies`:

```sql
-- Разрешить всем пользователям читать активные продукты
INSERT INTO rls_policies (table_name, user_id, operation, policy_type, condition) 
VALUES ('products', NULL, 'select', 'allow', 'is_active = TRUE');

-- Разрешить пользователям изменять только свои продукты
INSERT INTO rls_policies (table_name, user_id, operation, policy_type, condition) 
VALUES ('products', NULL, 'update', 'allow', 'created_by = {user_id}');
```

## 📊 Фильтрация и сортировка

### Операторы фильтрации:
- `eq` - равно
- `ne` - не равно
- `gt` - больше
- `gte` - больше или равно
- `lt` - меньше
- `lte` - меньше или равно
- `like` - содержит
- `ilike` - содержит (без учета регистра)
- `in` - в списке
- `nin` - не в списке

### Примеры запросов:
```http
# Фильтрация по цене
GET /api/tables/products?filter.price=gt:100

# Поиск по названию
GET /api/tables/products?filter.name=like:Laptop

# Сортировка
GET /api/tables/products?order=price.desc,name.asc

# Пагинация
GET /api/tables/products?limit=10&offset=20
```

## 🛠️ RPC функции

### SQL функции
```javascript
{
  "function_name": "get_category_stats",
  "function_type": "sql",
  "function_body": "SELECT c.name, COUNT(p.id) as product_count FROM categories c LEFT JOIN products p ON c.id = p.category_id GROUP BY c.id, c.name",
  "requires_auth": false
}
```

### JavaScript функции
```javascript
{
  "function_name": "process_order",
  "function_type": "javascript",
  "function_body": `
    const { orderId, items } = params;
    let total = 0;
    
    for (const item of items) {
      const product = await Database.query('SELECT price FROM products WHERE id = ?', [item.product_id]);
      total += product[0].price * item.quantity;
    }
    
    await Database.query('UPDATE orders SET total = ? WHERE id = ?', [total, orderId]);
    return { orderId, total };
  `,
  "requires_auth": true
}
```

## 📋 Доступные команды

### 🚀 **Основные команды**
```bash
# Установка зависимостей и инициализация БД
npm run postinstall

# Запуск backend сервера
npm run start:backend

# Запуск frontend приложения
npm run start:frontend

# Продакшн режим (сборка + запуск)
npm run start:prod
```

### 🛠️ **Команды разработки**
```bash
# Запуск в режиме разработки с автоперезагрузкой
npm run dev

# Установка зависимостей frontend
cd frontend && npm install

# Сборка frontend для продакшна
npm run build:frontend
```

### 🗄️ **Команды базы данных**
```bash
# Инициализация базы данных
npm run init-db

# Создание первого администратора
curl -X POST http://localhost:3001/api/auth/create-first-admin \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123","name":"Admin"}'
```

## ⚙️ Конфигурация

### 🔧 **Переменные окружения**

| Переменная | Описание | По умолчанию | Обязательная |
|------------|----------|--------------|--------------|
| `DB_HOST` | Хост базы данных | localhost | ✅ |
| `DB_PORT` | Порт базы данных | 3306 | ❌ |
| `DB_USER` | Пользователь БД | root | ✅ |
| `DB_PASSWORD` | Пароль БД | - | ✅ |
| `DB_NAME` | Имя базы данных | isql_db | ✅ |
| `JWT_SECRET` | Секретный ключ JWT | - | ✅ |
| `JWT_EXPIRES_IN` | Время жизни токена | 24h | ❌ |
| `PORT` | Порт backend сервера | 3001 | ✅ |
| `NODE_ENV` | Окружение | development | ❌ |
| `REACT_APP_API_URL` | URL API для frontend | http://localhost:3001/api | ✅ |

## 🌟 Особенности и улучшения

### 🎨 **Современный UI/UX**
- <span style="color:red;">TODO:</span> **Адаптивный дизайн** - работает на всех устройствах
- **Темная/светлая тема** - автоматическое переключение
- **Анимации** - плавные переходы и эффекты
- <span style="color:red;">TODO:</span> **Real-time обновления** - живые данные без перезагрузки
- <span style="color:red;">TODO:</span> **Интуитивный интерфейс** - простота использования

### ⚡ **Производительность**
- **Автоматическая оптимизация** - lazy loading компонентов
- **Кэширование** - React Query для эффективного управления данными
- **Мониторинг в реальном времени** - обновления каждые 5-10 секунд
- **Асинхронные операции** - неблокирующие запросы

### 🔧 **Разработка**
- **Hot Reload** - автоматическая перезагрузка при изменениях
- **Concurrently** - одновременный запуск backend и frontend
- **Автоматическая установка** - зависимости устанавливаются автоматически
- **Готовая конфигурация** - минимальная настройка для запуска

## 🚨 Безопасность

### 🔐 **Многоуровневая защита**
- **JWT аутентификация** - безопасные токены доступа
- **Row Level Security (RLS)** - контроль доступа на уровне строк
- **Валидация данных** - проверка всех входных параметров
- **Защита от SQL инъекций** - параметризованные запросы
- **Rate limiting** - защита от злоупотреблений
- **CORS настройки** - безопасные cross-origin запросы
- **Хеширование паролей** - bcrypt для защиты паролей

## 📝 Примеры использования

### React/JavaScript
```javascript
// Получение данных
const response = await fetch('/api/tables/products', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
const data = await response.json();

// Создание записи
const newProduct = await fetch('/api/tables/products', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'New Product',
    price: 99.99
  })
});
```

### cURL
```bash
# Получить все продукты
curl -H "Authorization: Bearer <token>" \
     http://localhost:3000/api/tables/products

# Создать продукт
curl -X POST \
     -H "Authorization: Bearer <token>" \
     -H "Content-Type: application/json" \
     -d '{"name":"New Product","price":99.99}' \
     http://localhost:3000/api/tables/products
```

## Troubleshooting

### ❌ **Частые проблемы**

#### **Ошибка подключения к БД**
```bash
# Проверьте настройки в .env файле
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password

# Убедитесь, что MariaDB запущен
sudo systemctl status mariadb
```

#### **Ошибка портов**
```bash
# Проверьте, что порты свободны
netstat -tulpn | grep :3000
netstat -tulpn | grep :3001

# Измените порты в .env если нужно
PORT=3002
REACT_APP_API_URL=http://localhost:3002/api
```

#### **Проблемы с зависимостями**
```bash
# Очистите кэш и переустановите
rm -rf node_modules package-lock.json
rm -rf frontend/node_modules frontend/package-lock.json
npm install
```

### 🔧 **Отладка**

#### **Логи backend**
```bash
# Запуск с подробными логами
DEBUG=* npm run start:backend
```

#### **Логи frontend**
```bash
# Запуск с отладкой React
cd frontend && REACT_APP_DEBUG=true npm start
```

## 📚 FAQ

### **Q: Как создать первого администратора?**
A: Используйте API endpoint `/api/auth/create-first-admin` или выполните:
```bash
curl -X POST http://localhost:3001/api/auth/create-first-admin \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123","name":"Admin"}'
```

### **Q: Как изменить порты?**
A: Отредактируйте `.env` файл:
```env
PORT=3002                    # Backend порт
REACT_APP_API_URL=http://localhost:3002/api  # Frontend API URL
```

### **Q: Как настроить HTTPS?**
A: Добавьте SSL сертификаты и настройте reverse proxy (nginx/apache).

### **Q: Как масштабировать приложение?**
A: Используйте load balancer и несколько экземпляров backend с общей БД.

## 🤝 Вклад в проект

### 🚀 **Как внести вклад**
1. **Fork** репозитория
2. **Создайте** ветку для новой функции: `git checkout -b feature/amazing-feature`
3. **Внесите** изменения и закоммитьте: `git commit -m 'Add amazing feature'`
4. **Push** в ветку: `git push origin feature/amazing-feature`
5. **Создайте** Pull Request

### 📋 **Стандарты кода**
- Используйте **ESLint** и **Prettier** для форматирования
- Пишите **тесты** для новой функциональности
- Обновляйте **документацию** при изменениях API
- Следуйте **conventional commits** для сообщений коммитов

## 📄 Лицензия

Этот проект лицензирован под **MIT License** - см. файл [LICENSE](LICENSE) для деталей.

## 🙏 Благодарности

- **MariaDB** - за отличную базу данных
- **React** - за современный frontend фреймворк
- **Express.js** - за простой и мощный backend
- **Tailwind CSS** - за красивый дизайн
- **Lucide React** - за иконки

---

<div align="center">

[⭐ Поставить звезду](https://github.com/titanoset/ISQL) | [🐛 Сообщить об ошибке](https://github.com/titanoset/ISQL/issues) | [💡 Предложить улучшение](https://github.com/titanoset/ISQL/issues)

</div>