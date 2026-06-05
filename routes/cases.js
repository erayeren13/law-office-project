const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

// 🔍 Helper (opsiyonel ama temiz kalsın diye bırakıyorum)
function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

//
// =======================
// GET ALL CASES (VIEW)
// =======================
//
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM cases_list_view ORDER BY case_id'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch cases' });
  }
});

//
// =======================
// CREATE CASE
// =======================
//
router.post('/', async (req, res) => {
  const {
    client_id,
    lawyer_id,
    case_number,
    case_type,
    status,
    opening_date,
  } = req.body;

  if (client_id == null || lawyer_id == null) {
    return res.status(400).json({
      error: 'client_id and lawyer_id are required',
    });
  }

  if (isEmpty(opening_date)) {
    return res.status(400).json({ error: 'opening_date is required' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO cases 
        (client_id, lawyer_id, case_number, case_type, status, opening_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        client_id,
        lawyer_id,
        case_number ?? null,
        case_type ?? null,
        status ?? 'Active',
        String(opening_date).trim(),
      ]
    );

    res.status(201).json({
      message: 'Case created successfully',
      data: rows[0],
    });

  } catch (err) {
    console.error(err);

    if (err.code === '23503') {
      return res.status(400).json({
        error: 'Invalid client_id or lawyer_id',
      });
    }

    res.status(500).json({ error: 'Failed to create case' });
  }
});

//
// =======================
// DELETE CASE
// =======================
//
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM cases WHERE case_id = $1',
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Case not found' });
    }

    res.json({ message: 'Case deleted successfully' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete case' });
  }
});

//
// =======================
// UPDATE CASE
// =======================
//
router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  const { status, opening_date } = req.body;

  const updates = [];
  const values = [];
  let index = 1;

  if (status !== undefined) {
    if (isEmpty(status)) {
      return res.status(400).json({ error: 'status cannot be empty' });
    }
    updates.push(`status = $${index++}`);
    values.push(String(status).trim());
  }

  if (opening_date !== undefined) {
    if (isEmpty(opening_date)) {
      return res.status(400).json({ error: 'opening_date cannot be empty' });
    }
    updates.push(`opening_date = $${index++}`);
    values.push(String(opening_date).trim());
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  values.push(id);

  try {
    const { rows } = await pool.query(
      `UPDATE cases 
       SET ${updates.join(', ')} 
       WHERE case_id = $${index}
       RETURNING *`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Case not found' });
    }

    res.json({
      message: 'Case updated successfully',
      data: rows[0],
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update case' });
  }
});

module.exports = router;