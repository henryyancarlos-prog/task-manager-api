const { Pool } = require('pg');
require('dotenv').config({override: true});

// Se soportan dos formas de configuracion:
// 1) DATABASE_URL completa (comun en Render, Railway, etc.)
// 2) Variables separadas (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME)
const useConnectionString = !!process.env.DATABASE_URL;

const sslConfig =
  process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false;

const pool = useConnectionString
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: sslConfig,
    })
  : new Pool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: sslConfig,
    });

pool.on('error', (err) => {
  console.error('Error inesperado en el cliente de PostgreSQL', err);
});

// Funcion helper para ejecutar queries
const query = (text, params) => pool.query(text, params);

// Funcion para verificar la conexion (usada en el endpoint /health)
const checkConnection = async () => {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch (err) {
    console.error('ERROR DE CONEXION:', err.message);
    return false;
  }
};

module.exports = { pool, query, checkConnection };
