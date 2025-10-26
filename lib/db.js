// lib/db.js
import mysql from 'mysql2/promise';

const db = mysql.createPool({
  host: process.env.MYSQL_HOST,      // contoh: 'localhost'
  user: process.env.MYSQL_USER,      // contoh: 'root'
  password: process.env.MYSQL_PASSWORD, // contoh: 'password'
  database: process.env.MYSQL_DATABASE, // contoh: 'your_db_name'
});

export default db;
