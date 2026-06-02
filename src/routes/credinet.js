const router = require('express').Router();
const axios = require('axios');

const api = () => axios.create({
  baseURL: process.env.CREDINET_API_URL,
  headers: { Authorization: `Bearer ${process.env.CREDINET_TOKEN}` },
  timeout: 90000
});

// GET /api/credinet/debitos/:conta
router.get('/debitos/:conta', async (req, res) => {
  try {
    const { data } = await api().get(`/debitos/${req.params.conta}`);
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: 'Erro ao consultar Credinet.', detalhe: err.message });
  }
});

// GET /api/credinet/status
router.get('/status', async (req, res) => {
  try {
    const { data } = await api().get('/health');
    res.json({ online: true, ...data });
  } catch {
    res.json({ online: false });
  }
});

module.exports = router;
