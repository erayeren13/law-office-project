const express = require('express');
const pool = require('../db/pool');
const { resolveStatus, buildListQuery } = require('./statusUtils');

const router = express.Router();

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

router.post('/', async (req, res) => {
  const { first_name, last_name, specialization, baro_no, status, hire_date } =
    req.body;

  const missing = [];
  if (isEmpty(first_name)) missing.push('first_name');
  if (isEmpty(last_name)) missing.push('last_name');
  if (isEmpty(specialization)) missing.push('specialization');
  if (isEmpty(baro_no)) missing.push('baro_no');
  if (isEmpty(hire_date)) missing.push('hire_date');

  if (missing.length > 0) {
    return res.status(400).json({
      error: 'Required fields must not be empty',
      missing,
    });
  }

  const statusResult = resolveStatus(status, true);
  if (statusResult.error) {
    return res.status(400).json({ error: statusResult.error });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO lawyers (first_name, last_name, specialization, baro_no, status, hire_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        String(first_name).trim(),
        String(last_name).trim(),
        String(specialization).trim(),
        String(baro_no).trim(),
        statusResult.value,
        String(hire_date).trim(),
      ]
    );

    res.status(201).json({
      message: 'Lawyer created successfully',
      data: rows[0],
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const query = buildListQuery('lawyers', 'lawyer_id', req.query.status);
    const { rows } = await pool.query(query.text, query.values);
    res.json(rows);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, specialization, baro_no, status, hire_date } =
    req.body;

  const updates = [];
  const values = [];
  let index = 1;

  if (first_name !== undefined) {
    if (isEmpty(first_name)) {
      return res.status(400).json({ error: 'first_name cannot be empty' });
    }
    updates.push(`first_name = $${index++}`);
    values.push(String(first_name).trim());
  }
  if (last_name !== undefined) {
    if (isEmpty(last_name)) {
      return res.status(400).json({ error: 'last_name cannot be empty' });
    }
    updates.push(`last_name = $${index++}`);
    values.push(String(last_name).trim());
  }
  if (specialization !== undefined) {
    if (isEmpty(specialization)) {
      return res.status(400).json({ error: 'specialization cannot be empty' });
    }
    updates.push(`specialization = $${index++}`);
    values.push(String(specialization).trim());
  }
  if (baro_no !== undefined) {
    if (isEmpty(baro_no)) {
      return res.status(400).json({ error: 'baro_no cannot be empty' });
    }
    updates.push(`baro_no = $${index++}`);
    values.push(String(baro_no).trim());
  }
  if (status !== undefined) {
    const statusResult = resolveStatus(status, false);
    if (statusResult.error) {
      return res.status(400).json({ error: statusResult.error });
    }
    updates.push(`status = $${index++}`);
    values.push(statusResult.value);
  }
  if (hire_date !== undefined) {
    if (isEmpty(hire_date)) {
      return res.status(400).json({ error: 'hire_date cannot be empty' });
    }
    updates.push(`hire_date = $${index++}`);
    values.push(String(hire_date).trim());
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  values.push(id);

  try {
    const { rows } = await pool.query(
      `UPDATE lawyers SET ${updates.join(', ')} WHERE lawyer_id = $${index} RETURNING *`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Lawyer not found' });
    }

    res.json({
      message: 'Lawyer updated successfully',
      data: rows[0],
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM lawyers WHERE lawyer_id = $1',
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Lawyer not found' });
    }

    res.json({ message: 'Lawyer deleted successfully' });
  } catch (err) {
    console.log(err);
    if (err.code === '23503') {
      return res.status(400).json({
        error: 'Cannot delete lawyer: related records exist',
      });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
