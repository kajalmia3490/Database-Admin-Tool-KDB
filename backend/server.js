const dotenv = require('dotenv'); dotenv.config({ processEnv: process.env });
const express = require('express');
const cors    = require('cors');
const { getPool, getDatabaseList, sql } = require('./db');
const TABLES = require('./tables');

const app = express();
app.use(cors());
app.use(express.json());

const quoteCol = (col) => `[${col}]`;

// ─── GET database list ───────────────────────────────────────────────
app.get('/api/databases', (req, res) => {
  res.json(getDatabaseList());
});

// ─── GET all tables list ─────────────────────────────────────────────
app.get('/api/tables', (req, res) => {
  const list = Object.entries(TABLES).map(([name, meta]) => ({
    name,
    label:      meta.label,
    primaryKey: meta.primaryKey,
    fields:     meta.fields,
  }));
  res.json(list);
});

// ─── GET rows (pagination + search) ─────────────────────────────────
app.get('/api/:db/tables/:table/rows', async (req, res) => {
  const { db, table } = req.params;
  const meta = TABLES[table];
  if (!meta) return res.status(404).json({ error: 'Table not found' });

  const page        = parseInt(req.query.page)     || 1;
  const pageSize    = parseInt(req.query.pageSize) || 50;
  const search      = (req.query.search || '').trim();
  const searchField = req.query.searchField || meta.fields[0];
  const offset      = (page - 1) * pageSize;

  try {
    const pool = await getPool(db);

    // STEP 1: Get actual columns from database
    const colResult = await pool.request()
      .input('table', sql.NVarChar, table)
      .query(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME = @table
      `);

    const actualCols = colResult.recordset.map(r => r.COLUMN_NAME);

    // STEP 2: Filter only existing columns
    const validFields = meta.fields.filter(f => actualCols.includes(f));

    if (validFields.length === 0) {
      return res.json({ rows: [], total: 0, page, pageSize, totalPages: 1 });
    }

    const cols = validFields.map(quoteCol).join(', ');

    let whereClause = '';

    // Count
    const countReq = pool.request();
    if (search && validFields.includes(searchField)) {
      countReq.input('search', sql.NVarChar, `%${search}%`);
      whereClause = `WHERE CAST(${quoteCol(searchField)} AS NVARCHAR(MAX)) LIKE @search`;
    }

    const countResult = await countReq.query(
      `SELECT COUNT(*) as total FROM [${table}] ${whereClause}`
    );

    const total = countResult.recordset[0].total;

    // Data
    const dataReq = pool.request();
    if (search && validFields.includes(searchField)) {
      dataReq.input('search', sql.NVarChar, `%${search}%`);
    }

    dataReq.input('rowStart', sql.Int, offset + 1);
    dataReq.input('rowEnd', sql.Int, offset + pageSize);

    const dataResult = await dataReq.query(`
      SELECT ${cols} FROM (
        SELECT ${cols}, ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS _rn
        FROM [${table}] ${whereClause}
      ) AS _paged
      WHERE _rn BETWEEN @rowStart AND @rowEnd
    `);

    res.json({
      rows: dataResult.recordset,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    });

  } catch (err) {
    console.error('[GET ROWS ERROR]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── INSERT a row ────────────────────────────────────────────────────
app.post('/api/:db/tables/:table/rows', async (req, res) => {
  const { db, table } = req.params;
  const meta = TABLES[table];
  if (!meta) return res.status(404).json({ error: 'Table not found' });

  const data = req.body;
  const keys = Object.keys(data).filter(
    (k) => meta.fields.includes(k) && data[k] !== '' && data[k] !== null && data[k] !== undefined
  );
  if (keys.length === 0) return res.status(400).json({ error: 'No valid fields provided' });

  try {
    const pool    = await getPool(db);
    const request = pool.request();
    keys.forEach((k) => request.input(k, data[k]));
    const cols = keys.map(quoteCol).join(', ');
    const vals = keys.map((k) => `@${k}`).join(', ');
    await request.query(`INSERT INTO [${table}] (${cols}) VALUES (${vals})`);
    res.json({ success: true, message: 'Row inserted successfully' });
  } catch (err) {
    console.error('[INSERT ERROR]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── UPDATE a row ────────────────────────────────────────────────────
app.put('/api/:db/tables/:table/rows', async (req, res) => {
  const { db, table } = req.params;
  const meta = TABLES[table];
  if (!meta) return res.status(404).json({ error: 'Table not found' });

  const { pkValues, updates } = req.body;
  if (!pkValues || !updates) return res.status(400).json({ error: 'pkValues and updates required' });

  const updateKeys = Object.keys(updates).filter(
    (k) => meta.fields.includes(k) && !meta.primaryKey.includes(k)
  );
  if (updateKeys.length === 0) return res.status(400).json({ error: 'No updatable fields' });

  try {
    const pool    = await getPool(db);
    const request = pool.request();
    updateKeys.forEach((k) => request.input(`upd_${k}`, updates[k] ?? null));
    meta.primaryKey.forEach((k) => request.input(`pk_${k}`, pkValues[k] ?? null));
    const setClause   = updateKeys.map((k) => `${quoteCol(k)} = @upd_${k}`).join(', ');
    const whereClause = meta.primaryKey.map((k) => `${quoteCol(k)} = @pk_${k}`).join(' AND ');
    await request.query(`UPDATE [${table}] SET ${setClause} WHERE ${whereClause}`);
    res.json({ success: true, message: 'Row updated successfully' });
  } catch (err) {
    console.error('[UPDATE ERROR]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── DELETE a row ────────────────────────────────────────────────────
app.delete('/api/:db/tables/:table/rows', async (req, res) => {
  const { db, table } = req.params;
  const meta = TABLES[table];
  if (!meta) return res.status(404).json({ error: 'Table not found' });

  const { pkValues } = req.body;
  if (!pkValues) return res.status(400).json({ error: 'pkValues required' });

  try {
    const pool    = await getPool(db);
    const request = pool.request();
    meta.primaryKey.forEach((k) => request.input(`pk_${k}`, pkValues[k] ?? null));
    const whereClause = meta.primaryKey.map((k) => `${quoteCol(k)} = @pk_${k}`).join(' AND ');
    await request.query(`DELETE FROM [${table}] WHERE ${whereClause}`);
    res.json({ success: true, message: 'Row deleted successfully' });
  } catch (err) {
    console.error('[DELETE ERROR]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── UPDATE single cell ──────────────────────────────────────────────
app.patch('/api/:db/tables/:table/cell', async (req, res) => {
  const { db, table } = req.params;
  const meta = TABLES[table];
  if (!meta) return res.status(404).json({ error: 'Table not found' });

  const { pkValues, field, value } = req.body;
  if (!pkValues || !field) return res.status(400).json({ error: 'pkValues and field required' });
  if (!meta.fields.includes(field)) return res.status(400).json({ error: 'Invalid field' });

  try {
    const pool    = await getPool(db);
    const request = pool.request();
    request.input('val', value ?? null);
    meta.primaryKey.forEach((k) => request.input(`pk_${k}`, pkValues[k] ?? null));
    const whereClause = meta.primaryKey.map((k) => `${quoteCol(k)} = @pk_${k}`).join(' AND ');
    await request.query(`UPDATE [${table}] SET ${quoteCol(field)} = @val WHERE ${whereClause}`);
    res.json({ success: true, message: 'Cell updated successfully' });
  } catch (err) {
    console.error('[CELL UPDATE ERROR]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── Health check ─────────────────────────────────────────────────────
app.get('/api/health', async (req, res) => {
  const dbs = getDatabaseList();
  console.log('[health] DB_NAMES:', process.env.DB_NAMES);
  console.log('[health] dbs list:', dbs);
  
  if (dbs.length === 0) {
    return res.status(500).json({ 
      status: 'error', 
      message: 'No databases configured. Check DB_NAMES in .env',
      env_DB_NAMES: process.env.DB_NAMES
    });
  }

  try {
    await getPool(dbs[0]);
    res.json({ status: 'connected', databases: dbs });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message, databases: dbs });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Databases configured: ${getDatabaseList().join(', ')}`);
});
