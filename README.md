# 🚀 Jackson Hub — API Central

Hub central que unifica todos os sistemas e APIs do Jackson em um único serviço no Railway.

## Serviços integrados

| Serviço | Rota base | Descrição |
|---|---|---|
| DETRAN SC | `/api/detran` | RPA DetranNet — veículos, débitos, restrições |
| DataJud CNJ | `/api/datajud` | Processos judiciais via API pública CNJ |
| Credinet | `/api/credinet` | Débitos Sicoob/Creditran via RPA |
| Signer | `/api/signer` | Assinatura digital Despasigner |
| FIPE Placa | `/api/fipe` | Valor FIPE do veículo pela placa |

## Deploy rápido no Railway

```bash
# 1. Clone e configure
git clone https://github.com/jacksontomelin/jackson-hub.git
cd jackson-hub
cp .env.example .env
# Edite o .env com suas URLs e tokens

# 2. Suba para GitHub
git add .
git commit -m "inicial"
git push origin main

# 3. Railway
# railway.app → New Project → Deploy from GitHub Repo → jacksontomelin/jackson-hub
# Configure as variáveis de ambiente no painel do Railway
```

## Variáveis obrigatórias

```env
HUB_API_KEY=sua_chave_mestra
DETRAN_API_URL=https://seu-detran-rpa.up.railway.app
DATAJUD_API_KEY=cDZHYzlZa0JadVREZDJCendQbXY6SkJlTzNjLV9TRENyQk1RdnFKZGRQdw==
CREDINET_API_URL=https://seu-credinet.up.railway.app
SIGNER_API_URL=https://signer-production-1db4.up.railway.app
FIPLACA_URL=https://seu-fiplaca.up.railway.app
```

## Endpoints principais

- `GET  /health` — status geral
- `GET  /api/detran/placa/:placa`
- `POST /api/detran/consultar` — `{ placa, cpf, renavam }`
- `POST /api/datajud/processo` — `{ numero, tribunal }`
- `POST /api/datajud/cpf` — `{ cpf, tribunal }`
- `GET  /api/credinet/debitos/:conta`
- `POST /api/signer/enviar` — `{ nome, cpf, email, pdf }`
- `GET  /api/fipe/placa/:placa`

Todos os endpoints exigem `X-API-Key: <HUB_API_KEY>` no header.
