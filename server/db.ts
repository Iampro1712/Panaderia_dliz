import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export const pool = mysql.createPool({
  host:     process.env.DB_SERVER   || '',
  port:     Number(process.env.DB_PORT) || 3306,
  user:     process.env.DB_USER     || '',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || '',
  charset:  'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
});

export const conectarDB = async () => {
  try {
    const conn = await pool.getConnection();
    console.log('Conexión exitosa a MySQL (johny)!');
    conn.release();
  } catch (err: any) {
    console.error('Error fatal al conectar a MySQL:', err.message);
    throw err;
  }
};
