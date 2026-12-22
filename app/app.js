const path = require('node:path');
const express = require('express');
const { estimate } = require('./estimate');

const app = express();
app.disable('x-powered-by');
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// The pipeline bakes the commit SHA into the image as APP_VERSION.
app.get('/version', (req, res) => {
  res.type('text').send(process.env.APP_VERSION || 'local');
});

app.get('/api/estimate', (req, res) => {
  // Number('') is 0, so a missing or empty value is turned into NaN and rejected.
  const toNumber = (value) => (value ? Number(value) : NaN);
  try {
    res.json(estimate(toNumber(req.query.rate), toNumber(req.query.hours)));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = { app };
