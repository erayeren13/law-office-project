const express = require('express');
const pool = require('../db/pool');
const { resolveStatus, buildListQuery } = require('./statusUtils');

const router = express.Router();

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

router.post('/', async (req, res) => {
  const { first_name, last_name, email, phone, tc_no, status, registration_date } =
    req.body;

  const missing = [];
  if (isEmpty(first_name)) missing.push('first_name');
  if (isEmpty(last_name)) missing.push('last_name');
  if (isEmpty(email)) missing.push('email');
  if (isEmpty(phone)) missing.push('phone');
  if (isEmpty(tc_no)) missing.push('tc_no');
  if (isEmpty(registration_date)) missing.push('registration_date');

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
      `INSERT INTO clients (first_name, last_name, email, phone, tc_no, status, registration_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        String(first_name).trim(),
        String(last_name).trim(),
        String(email).trim(),
        String(phone).trim(),
        String(tc_no).trim(),
        statusResult.value,
        String(registration_date).trim(),
      ]
    );

    res.status(201).json({
      message: 'Client created successfully',
      data: rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create client' });
  }
});

router.get('/', async (req, res) => {
  try {
    const query = buildListQuery('clients', 'client_id', req.query.status);
    const { rows } = await pool.query(query.text, query.values);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, email, phone, tc_no, status, registration_date } =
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
  if (email !== undefined) {
    if (isEmpty(email)) {
      return res.status(400).json({ error: 'email cannot be empty' });
    }
    updates.push(`email = $${index++}`);
    values.push(String(email).trim());
  }
  if (phone !== undefined) {
    if (isEmpty(phone)) {
      return res.status(400).json({ error: 'phone cannot be empty' });
    }
    updates.push(`phone = $${index++}`);
    values.push(String(phone).trim());
  }
  if (tc_no !== undefined) {
    if (isEmpty(tc_no)) {
      return res.status(400).json({ error: 'tc_no cannot be empty' });
    }
    updates.push(`tc_no = $${index++}`);
    values.push(String(tc_no).trim());
  }
  if (status !== undefined) {
    const statusResult = resolveStatus(status, false);
    if (statusResult.error) {
      return res.status(400).json({ error: statusResult.error });
    }
    updates.push(`status = $${index++}`);
    values.push(statusResult.value);
  }
  if (registration_date !== undefined) {
    if (isEmpty(registration_date)) {
      return res.status(400).json({ error: 'registration_date cannot be empty' });
    }
    updates.push(`registration_date = $${index++}`);
    values.push(String(registration_date).trim());
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  values.push(id);

  try {
    const { rows } = await pool.query(
      `UPDATE clients SET ${updates.join(', ')} WHERE client_id = $${index} RETURNING *`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.json({
      message: 'Client updated successfully',
      data: rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update client' });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM clients WHERE client_id = $1',
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.json({ message: 'Client deleted successfully' });
  } catch (err) {
    console.error(err);
    if (err.code === '23503') {
      return res.status(400).json({
        error: 'Cannot delete client: related records exist',
      });
    }
    res.status(500).json({ error: 'Failed to delete client' });
  }
});

module.exports = router;
