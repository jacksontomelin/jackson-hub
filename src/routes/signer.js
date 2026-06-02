const router = require('express').Router();
const axios = require('axios');
const FormData = require('form-data');

const api = () => axios.create({
  baseURL: process.env.SIGNER_API_URL,
  headers: { Authorization: `Bearer ${process.env.SIGNER_TOKEN}` },
  timeout: 120000
});

// POST /api/signer/enviar - envia documento para assinatura
router.post('/enviar', async (req, res) => {
  try {
    const { data } = await api().post('/enviar-documento', req.body);
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: 'Erro ao enviar documento para assinatura.', detalhe: err.message });
  }
});

// GET /api/signer/status
router.get('/status', async (req, res) => {
  try {
    const { data } = await api().get('/health');
    res.json({ online: true, ...data });
  } catch {
    res.json({ online: false });
  }
});

module.exports = router;
