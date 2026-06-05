const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

router.get('/', async (req, res) => {
  const { entity_type, action } = req.query;

  const conditions = [];
  const values = [];
  let index = 1;

  if (entity_type && String(entity_type).trim() !== '') {
    conditions.push(`entity_type = $${index++}`);
    values.push(String(entity_type).trim());
  }

  if (action && String(action).trim() !== '') {
    conditions.push(`action = $${index++}`);
    values.push(String(action).trim());
  }

  let query = 'SELECT * FROM all_logs';
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  query += ' ORDER BY created_at DESC';

  try {
    const { rows } = await pool.query(query, values);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch all logs' });
  }
});

module.exports = router;
