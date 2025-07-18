require('dotenv').config();
const mysql = require('mysql2/promise');

const {
  DB_HOST,
  DB_USER,
  DB_PASSWORD,
  DB_NAME,
  DB_PORT
} = process.env;

const getRandomDate = (start, end) => {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
};

const run = async () => {
  const conn = await mysql.createConnection({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    port: DB_PORT,
    multipleStatements: true
  });

  try {
    await conn.beginTransaction();

    await conn.query(`
  SET FOREIGN_KEY_CHECKS = 0;
  DROP TABLE IF EXISTS billing;
  DROP TABLE IF EXISTS subscriptions;
  DROP TABLE IF EXISTS plans;
  DROP TABLE IF EXISTS users;
  SET FOREIGN_KEY_CHECKS = 1;
`);


    await conn.query(`
      CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100) UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE plans (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        price DECIMAL(10, 2),
        billing_cycle ENUM('monthly', 'yearly'),
        features TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE subscriptions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        plan_id INT,
        start_date DATE,
        status ENUM('active', 'cancelled'),
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (plan_id) REFERENCES plans(id)
      );

      CREATE TABLE billing (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        plan_id INT,
        amount DECIMAL(10,2),
        payment_date DATE,
        transaction_id VARCHAR(100),
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (plan_id) REFERENCES plans(id)
      );
    `);

    const users = Array.from({ length: 20 }).map((_, i) => [
      `User ${i + 1}`,
      `user${i + 1}@example.com`
    ]);

    for (const [name, email] of users) {
      await conn.query(`INSERT INTO users (name, email) VALUES (?, ?)`, [name, email]);
    }

    const plans = [
      ['Basic', 10, 'monthly', '1 user,Email support'],
      ['Pro', 25, 'monthly', '5 users,Priority support,Reports'],
      ['Enterprise', 99, 'yearly', 'Unlimited users,Account manager,Analytics']
    ];
    for (const [name, price, cycle, features] of plans) {
      await conn.query(
        `INSERT INTO plans (name, price, billing_cycle, features) VALUES (?, ?, ?, ?)`,
        [name, price, cycle, features]
      );
    }

    const [userRows] = await conn.query(`SELECT * FROM users`);
    const [planRows] = await conn.query(`SELECT * FROM plans`);

    const statuses = ['active', 'cancelled'];
    const today = new Date();
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    for (const user of userRows) {
      const randomPlan = planRows[Math.floor(Math.random() * planRows.length)];
      const startDate = getRandomDate(startOfYear, today);
      const status = statuses[Math.floor(Math.random() * statuses.length)];

      await conn.query(
        `INSERT INTO subscriptions (user_id, plan_id, start_date, status) VALUES (?, ?, ?, ?)`,
        [user.id, randomPlan.id, startDate, status]
      );

      await conn.query(
        `INSERT INTO billing (user_id, plan_id, amount, payment_date, transaction_id) VALUES (?, ?, ?, ?, ?)`,
        [user.id, randomPlan.id, randomPlan.price, startDate, `TXN${user.id.toString().padStart(3, '0')}`]
      );
    }

    await conn.commit();
    console.log('✅ Seed complete with 20+ users, subscriptions, and billing records.');
  } catch (err) {
    await conn.rollback();
    console.error('❌ Seed failed:', err.message);
  } finally {
    await conn.end();
  }
};

run();
