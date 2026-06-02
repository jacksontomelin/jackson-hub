require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middlewares ─────────────────────────────────────────────────────────────
app.use(compression());
app.use(cors());
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: 'Muitas requisições. Aguarde e tente novamente.' }
});
app.use('/api/', limiter);

// Auth middleware
const authMiddleware = (req, res, next) => {
  const key = req.headers['x-api-key'] || req.query.apikey;
  if (process.env.NODE_ENV === 'development' || key === process.env.HUB_API_KEY) {
    return next();
  }
  return res.status(401).json({ error: 'API Key inválida ou ausente.' });
};

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/detran',   authMiddleware, require('./routes/detran'));
app.use('/api/datajud',  authMiddleware, require('./routes/datajud'));
app.use('/api/credinet', authMiddleware, require('./routes/credinet'));
app.use('/api/signer',   authMiddleware, require('./routes/signer'));
app.use('/api/fipe',     authMiddleware, require('./routes/fipe'));

// Health
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    services: {
      detran:   !!process.env.DETRAN_API_URL,
      datajud:  !!process.env.DATAJUD_API_KEY,
      credinet: !!process.env.CREDINET_API_URL,
      signer:   !!process.env.SIGNER_API_URL,
      fipe:     !!process.env.FIPLACA_URL,
    }
  });
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 Jackson Hub rodando na porta ${PORT}`);
  console.log(`   Dashboard: http://localhost:${PORT}`);
  console.log(`   Health:    http://localhost:${PORT}/health\n`);
});
