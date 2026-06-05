const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT d.*, c.case_number
      FROM documents d
      LEFT JOIN cases c ON d.case_id = c.case_id
      ORDER BY d.upload_date DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

router.post('/', async (req, res) => {
  const { case_id, document_name, upload_date } = req.body;

  const missing = [];
  if (case_id == null || case_id === '') missing.push('case_id');
  if (isEmpty(document_name)) missing.push('document_name');
  if (isEmpty(upload_date)) missing.push('upload_date');

  if (missing.length > 0) {
    return res.status(400).json({
      error: 'Required fields must not be empty',
      missing,
    });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO documents (case_id, document_name, upload_date)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [
        case_id,
        String(document_name).trim(),
        String(upload_date).trim(),
      ]
    );

    res.status(201).json({
      message: 'Document created successfully',
      data: rows[0],
    });
  } catch (err) {
    console.error(err);
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Invalid case_id' });
    }
    res.status(500).json({ error: 'Failed to create document' });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM documents WHERE document_id = $1',
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

module.exports = router;
