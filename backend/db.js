const dotenv = require('dotenv');
dotenv.config({ processEnv: process.env });

const sql = require('mssql');

const DB_NAMES = process.env.DB_NAMES
  ? process.env.DB_NAMES.split(',').map(d => d.trim()).filter(Boolean)
  : [];

console.log('[db.js] DB_NAMES loaded:', DB_NAMES);
console.log('[db.js] DB_SERVER:', process.env.DB_SERVER);
console.log('[db.js] DB_USER:', process.env.DB_USER);

const baseConfig = {
  server:   process.env.DB_SERVER,
  port:     parseInt(process.env.DB_PORT) || 1433,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: {
    encrypt:                false,
    trustServerCertificate: true,
    enableArithAbort:       true,
    connectTimeout:         30000,
    requestTimeout:         30000,
  },
  pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
};

const pools = {};

const getPool = async (dbName) => {
  if (!dbName) throw new Error('Database name is required');
  if (!DB_NAMES.includes(dbName)) throw new Error(`Database "${dbName}" is not in DB_NAMES list: [${DB_NAMES.join(', ')}]`);

  if (!pools[dbName]) {
    try {
      console.log(`[DB] Connecting to ${process.env.DB_SERVER}:${process.env.DB_PORT} / ${dbName}`);
      pools[dbName] = await new sql.ConnectionPool({ ...baseConfig, database: dbName }).connect();
      console.log(`[DB] Connected: ${dbName}`);
    } catch (err) {
      console.error(`[DB] Failed: ${dbName} —`, err.message);
      throw err;
    }
  }
  return pools[dbName];
};

const getDatabaseList = () => DB_NAMES;

module.exports = { getPool, getDatabaseList, sql };
