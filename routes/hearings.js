const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT h.*, c.case_number
      FROM hearings h
      LEFT JOIN cases c ON h.case_id = c.case_id
      ORDER BY h.hearing_date DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch hearings' });
  }
});

router.post('/', async (req, res) => {
  const { case_id, hearing_date, court_name, result } = req.body;

  const missing = [];
  if (case_id == null || case_id === '') missing.push('case_id');
  if (isEmpty(hearing_date)) missing.push('hearing_date');
  if (isEmpty(court_name)) missing.push('court_name');
  if (isEmpty(result)) missing.push('result');

  if (missing.length > 0) {
    return res.status(400).json({
      error: 'Required fields must not be empty',
      missing,
    });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO hearings (case_id, hearing_date, court_name, result)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        case_id,
        String(hearing_date).trim(),
        String(court_name).trim(),
        String(result).trim(),
      ]
    );

    res.status(201).json({
      message: 'Hearing created successfully',
      data: rows[0],
    });
  } catch (err) {
    console.error(err);
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Invalid case_id' });
    }
    res.status(500).json({ error: 'Failed to create hearing' });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM hearings WHERE hearing_id = $1',
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Hearing not found' });
    }

    res.json({ message: 'Hearing deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete hearing' });
  }
});

module.exports = router;
