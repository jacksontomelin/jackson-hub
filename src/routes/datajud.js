const router = require('express').Router();
const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: Number(process.env.CACHE_TTL_DATAJUD) || 3600 });

const TRIBUNAIS = {
  tjsc: 'api_publica_tjsc',
  tjsp: 'api_publica_tjsp',
  tjrj: 'api_publica_tjrj',
  tjrs: 'api_publica_tjrs',
  tjpr: 'api_publica_tjpr',
  tjmg: 'api_publica_tjmg',
  tjba: 'api_publica_tjba',
  tjpe: 'api_publica_tjpe',
  tjce: 'api_publica_tjce',
  tjgo: 'api_publica_tjgo',
};

const consultar = async (tribunal, query) => {
  const endpoint = TRIBUNAIS[tribunal];
  if (!endpoint) throw new Error(`Tribunal ${tribunal} não suportado.`);

  const { data } = await axios.post(
    `${process.env.DATAJUD_BASE_URL}/${endpoint}/_search`,
    { query, size: 20, sort: [{ dataAjuizamento: { order: 'desc' } }] },
    {
      headers: {
        Authorization: `APIKey ${process.env.DATAJUD_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    }
  );
  return data;
};

// ── POST /api/datajud/processo ───────────────────────────────────────────────
router.post('/processo', async (req, res) => {
  const { numero, tribunal = 'tjsc' } = req.body;
  if (!numero) return res.status(400).json({ error: 'Número do processo é obrigatório.' });

  const cacheKey = `datajud:num:${numero}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ ...cached, fonte: 'cache' });

  try {
    const result = await consultar(tribunal, { match: { numeroProcesso: numero } });
    const payload = { total: result.hits?.total?.value || 0, processos: result.hits?.hits || [] };
    cache.set(cacheKey, payload);
    res.json({ ...payload, fonte: 'api' });
  } catch (err) {
    res.status(502).json({ error: 'Erro ao consultar DataJud.', detalhe: err.message });
  }
});

// ── POST /api/datajud/cpf ────────────────────────────────────────────────────
router.post('/cpf', async (req, res) => {
  const { cpf, tribunal = 'tjsc' } = req.body;
  if (!cpf) return res.status(400).json({ error: 'CPF é obrigatório.' });

  const cpfLimpo = cpf.replace(/\D/g, '');
  const cacheKey = `datajud:cpf:${cpfLimpo}:${tribunal}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ ...cached, fonte: 'cache' });

  try {
    const result = await consultar(tribunal, { match: { 'partes.cpfCnpj': cpfLimpo } });
    const payload = { total: result.hits?.total?.value || 0, processos: result.hits?.hits || [] };
    cache.set(cacheKey, payload);
    res.json({ ...payload, fonte: 'api' });
  } catch (err) {
    res.status(502).json({ error: 'Erro ao consultar DataJud.', detalhe: err.message });
  }
});

// ── GET /api/datajud/tribunais ───────────────────────────────────────────────
router.get('/tribunais', (req, res) => {
  res.json({ tribunais: Object.keys(TRIBUNAIS) });
});

module.exports = router;
