const router = require('express').Router();
const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: Number(process.env.CACHE_TTL_FIPE) || 43200 });

// GET /api/fipe/placa/:placa
router.get('/placa/:placa', async (req, res) => {
  const placa = req.params.placa.toUpperCase();
  const cached = cache.get(`fipe:${placa}`);
  if (cached) return res.json({ ...cached, fonte: 'cache' });

  try {
    const { data } = await axios.get(
      `${process.env.FIPLACA_URL}/${placa}`,
      { timeout: 20000 }
    );
    cache.set(`fipe:${placa}`, data);
    res.json({ ...data, fonte: 'api' });
  } catch (err) {
    res.status(502).json({ error: 'Erro ao consultar FIPE.', detalhe: err.message });
  }
});

module.exports = router;
