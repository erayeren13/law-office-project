const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

router.get('/open_cases', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM open_cases');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch open_cases view' });
  }
});

router.get('/case_full_report', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM case_full_report');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch case_full_report view' });
  }
});

module.exports = router;
