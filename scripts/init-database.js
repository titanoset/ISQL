const mariadb = require('mariadb');
require('dotenv').config();

async function initDatabase() {
  let conn;
  try {
    conn = await mariadb.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    console.log('Connected to MariaDB server');

    const dbName = process.env.DB_NAME || 'isql_db';
    await conn.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    console.log(`Database ${dbName} created or already exists`);

    await conn.query(`USE ${dbName}`);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        role TINYINT DEFAULT 0 COMMENT '0=user, 1=admin, 2=super_admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_role (role)
      )
    `);
    console.log('Users table created');

    await conn.query(`
      CREATE TABLE IF NOT EXISTS rls_policies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        table_name VARCHAR(255) NOT NULL,
        user_id INT,
        operation ENUM('select', 'insert', 'update', 'delete') NOT NULL,
        policy_type ENUM('allow', 'deny') NOT NULL,
        \`condition\` TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_table_operation (table_name, operation),
        INDEX idx_user_table (user_id, table_name)
      )
    `);
    console.log('RLS policies table created');

    await conn.query(`
      CREATE TABLE IF NOT EXISTS rpc_functions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        function_name VARCHAR(255) UNIQUE NOT NULL,
        function_type ENUM('sql', 'javascript') NOT NULL,
        function_body TEXT NOT NULL,
        description TEXT,
        requires_auth BOOLEAN DEFAULT TRUE,
        active BOOLEAN DEFAULT TRUE,
        created_by INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_function_name (function_name),
        INDEX idx_active (active)
      )
    `);
    console.log('RPC functions table created');

    await conn.query(`
      INSERT IGNORE INTO rpc_functions (function_name, function_type, function_body, description, requires_auth) VALUES
      ('get_user_products', 'sql', 'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.created_by = {user_id}', 'Get products created by specific user', TRUE),
      ('get_category_stats', 'sql', 'SELECT c.name, COUNT(p.id) as product_count, AVG(p.price) as avg_price FROM categories c LEFT JOIN products p ON c.id = p.category_id GROUP BY c.id, c.name', 'Get statistics for categories', FALSE)
    `);
    console.log('Example RPC functions created');

    console.log('Database initialization completed successfully!');
    
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    if (conn) conn.close();
  }
}

initDatabase()
  .then(() => {
    console.log('Database setup complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Database setup failed:', error);
    process.exit(1);
  });
