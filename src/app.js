import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import generosRoutes from './routes/generosRoutes.js';
import livrosRoutes from './routes/livrosRoutes.js';
import { ErroApi } from './erros.js';

const app = express();

app.use(cors({ origin: process.env.FRONT_URL }));
app.use(express.json());
app.get('/health', (req, res) => {
  res.json({ status: 'ok', horario: new Date().toISOString() });
});

app.get('/', (req, res) => {
  res.json({
    nome: 'API Biblioteca Digital',
    versao: '1.0.0',
    rotas: [
      'GET /health',
      'POST /api/auth/cadastro',
      'POST /api/auth/login',
      'GET /api/auth/me',
      'GET /api/generos',
      'POST /api/generos',
      'GET /api/livros',
      'GET /api/livros/:id',
      'POST /api/livros',
      'PUT /api/livros/:id',
      'PATCH /api/livros/:id/status',
      'DELETE /api/livros/:id',
    ],
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/generos', generosRoutes);
app.use('/api/livros', livrosRoutes);

app.use((req, res) => {
  const erro = `Rota ${req.method} ${req.path} não existe`;
  res.status(404).json({ erro, mensagem: erro });
});

app.use((erro, req, res, next) => {

  if (erro instanceof ErroApi) {
    const corpo = { erro: erro.message, mensagem: erro.message };
    if (erro.detalhes) {
      corpo.detalhes = erro.detalhes;
      corpo.mensagem = erro.detalhes.join('. ');
    }
    return res.status(erro.status).json(corpo);
  }

  if (erro.type === 'entity.parse.failed') {
    const texto = 'JSON inválido no corpo da requisição';
    return res.status(400).json({ erro: texto, mensagem: texto });
  }

  if (erro.code === 'P2002') {
    const texto = 'Já existe um registro com esse valor';
    return res.status(409).json({ erro: texto, mensagem: texto });
  }
  console.error(erro);
  const texto = 'Erro interno no servidor';
  res.status(500).json({ erro: texto, mensagem: texto });
});

export default app;