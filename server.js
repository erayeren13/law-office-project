require('dotenv').config();

const path = require('path');
const express = require('express');
const pool = require('./db/pool');

const clientsRouter = require('./routes/clients');
const lawyersRouter = require('./routes/lawyers');
const casesRouter = require('./routes/cases');
const hearingsRouter = require('./routes/hearings');
const documentsRouter = require('./routes/documents');
const paymentsRouter = require('./routes/payments');
const allLogsRouter = require('./routes/allLogs');
const viewsRouter = require('./routes/views');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(express.static(path.join(__dirname), { index: false }));

app.use('/clients', clientsRouter);
app.use('/lawyers', lawyersRouter);
app.use('/cases', casesRouter);
app.use('/hearings', hearingsRouter);
app.use('/documents', documentsRouter);
app.use('/payments', paymentsRouter);
app.use('/all_logs', allLogsRouter);
app.use(viewsRouter);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});

async function start() {
  try {
    pool.logDbConnectionConfig();
    await pool.verifyConnection();
    console.log('PostgreSQL connection OK');
  } catch (err) {
    console.error('PostgreSQL startup check failed:', err.message);
    console.error(
      'Fix .env in',
      path.join(__dirname, '.env'),
      'then restart the server.'
    );
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
