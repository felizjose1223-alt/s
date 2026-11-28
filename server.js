require('dotenv').config();
const express = require('express');
const path = require('path');

const newsHandler = require('./api/news');
const articleFullHandler = require('./api/article-full');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'AURUM NEWS Local Server',
    hasApiKey: Boolean(process.env.NEWSDATA_API_KEY && process.env.NEWSDATA_API_KEY !== 'tu_clave_newsdata_aqui'),
    timestamp: new Date().toISOString()
  });
});

app.get('/api/news', (req, res) => newsHandler(req, res));
app.get('/api/article-full', (req, res) => articleFullHandler(req, res));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n====================================================`);
  console.log(`  AURUM NEWS corriendo en http://localhost:${PORT}`);
  console.log(`  Salud API: http://localhost:${PORT}/api/health`);
  console.log(`====================================================\n`);
});
