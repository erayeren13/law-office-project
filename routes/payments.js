const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT p.*, c.case_number
      FROM payments p
      LEFT JOIN cases c ON p.case_id = c.case_id
      ORDER BY p.payment_date DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

router.post('/', async (req, res) => {
  const { case_id, amount, payment_date, payment_method } = req.body;

  const missing = [];
  if (case_id == null || case_id === '') missing.push('case_id');
  if (amount == null || amount === '') missing.push('amount');
  if (isEmpty(payment_date)) missing.push('payment_date');
  if (isEmpty(payment_method)) missing.push('payment_method');

  if (missing.length > 0) {
    return res.status(400).json({
      error: 'Required fields must not be empty',
      missing,
    });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO payments (case_id, amount, payment_date, payment_method)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        case_id,
        amount,
        String(payment_date).trim(),
        String(payment_method).trim(),
      ]
    );

    res.status(201).json({
      message: 'Payment created successfully',
      data: rows[0],
    });
  } catch (err) {
    console.error(err);
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Invalid case_id' });
    }
    res.status(500).json({ error: 'Failed to create payment' });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM payments WHERE payment_id = $1',
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    res.json({ message: 'Payment deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete payment' });
  }
});

module.exports = router;
