import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import generosRoutes from './routes/generosRoutes.js';
import livrosRoutes from './routes/livrosRoutes.js';
import { cadastrar, login } from './controllers/authController.js';
import { ErroApi } from './erros.js';

const app = express();

const origensPermitidas = [
  'https://biblioteca-digital-gestao.vercel.app',
  'http://localhost:3000',
  ...(process.env.FRONT_URL ? process.env.FRONT_URL.split(',') : []),
].map((url) => url.trim().replace(/\/$/, ''));

app.use(cors({ origin: origensPermitidas }));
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
      'POST /usuarios',
      'POST /login',
      'GET /api/auth/me',
      'GET /generos',
      'POST /generos',
      'GET /livros?genero=ID',
      'GET /livros/:id',
      'POST /livros',
      'PUT /livros/:id',
      'PATCH /livros/:id/status',
      'DELETE /livros/:id',
    ],
    observacao: 'As rotas do Prof. Junior (/api/auth/cadastro, /api/auth/login, /api/generos, /api/livros) continuam funcionando.',
  });
});

app.post('/usuarios', cadastrar);
app.post('/login', login);
app.use('/generos', generosRoutes);
app.use('/livros', livrosRoutes);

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