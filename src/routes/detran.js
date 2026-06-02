const router = require('express').Router();
const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: Number(process.env.CACHE_TTL_DETRAN) || 86400 });

// ── POST /api/detran/consultar ───────────────────────────────────────────────
// Proxy para o RPA DETRAN SC existente (api_detrannetsc)
router.post('/consultar', async (req, res) => {
  const { placa, cpf, renavam } = req.body;
  if (!placa) return res.status(400).json({ error: 'Placa é obrigatória.' });

  const cacheKey = `detran:${placa.toUpperCase()}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ ...cached, fonte: 'cache' });

  try {
    const response = await axios.post(
      `${process.env.DETRAN_API_URL}/consultar`,
      { placa, cpf, renavam },
      {
        headers: { Authorization: `Bearer ${process.env.DETRAN_TOKEN}` },
        timeout: 60000
      }
    );
    cache.set(cacheKey, response.data);
    res.json({ ...response.data, fonte: 'api' });
  } catch (err) {
    res.status(502).json({ error: 'Erro ao consultar DETRAN SC.', detalhe: err.message });
  }
});

// ── GET /api/detran/placa/:placa ─────────────────────────────────────────────
router.get('/placa/:placa', async (req, res) => {
  const placa = req.params.placa.toUpperCase();
  const cacheKey = `detran:${placa}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ ...cached, fonte: 'cache' });

  try {
    const response = await axios.get(
      `${process.env.DETRAN_API_URL}/placa/${placa}`,
      { headers: { Authorization: `Bearer ${process.env.DETRAN_TOKEN}` }, timeout: 60000 }
    );
    cache.set(cacheKey, response.data);
    res.json({ ...response.data, fonte: 'api' });
  } catch (err) {
    res.status(502).json({ error: 'Erro ao consultar DETRAN SC.', detalhe: err.message });
  }
});

// ── GET /api/detran/status ───────────────────────────────────────────────────
router.get('/status', async (req, res) => {
  try {
    const r = await axios.get(`${process.env.DETRAN_API_URL}/health`, { timeout: 5000 });
    res.json({ online: true, ...r.data });
  } catch {
    res.json({ online: false });
  }
});

module.exports = router;
