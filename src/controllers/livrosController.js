// Controller de livros: as regras de cada operação. Os dados vêm do banco (Prisma).
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { formatarLivro } from '../lib/formatarLivro.js';
import {
  STATUS_VALIDOS,
  normalizar,
  validarLivro,
  montarDados,
  lerId,
} from '../validacao/livroValidacao.js';

// traz o gênero junto em todas as consultas
const incluir = { genero: true };

async function buscarOuFalhar(id) {
  const livro = await prisma.livro.findUnique({ where: { id }, include: incluir });
  if (!livro) {
    throw new ErroApi(404, 'Livro não encontrado');
  }
  return livro;
}

async function conferirGenero(generoId) {
  if (generoId === undefined) return;
  const genero = await prisma.genero.findUnique({ where: { id: generoId } });
  if (!genero) {
    throw new ErroApi(400, 'Dados inválidos', ['genero_id não existe']);
  }
}

// ISBN repetido vira 409 com mensagem clara (o banco recusa por causa do @unique)
function tratarIsbnRepetido(erro) {
  if (erro.code === 'P2002') {
    throw new ErroApi(409, 'Já existe um livro com esse ISBN');
  }
  throw erro;
}

// GET /livros  (opcional: ?genero=ID)
export async function listar(req, res) {
  const where = {};
  if (req.query.genero !== undefined && req.query.genero !== '') {
    where.generoId = lerId(req.query.genero);
  }
  const livros = await prisma.livro.findMany({ where, include: incluir, orderBy: { id: 'asc' } });
  res.json(livros.map(formatarLivro));
}

// GET /livros/:id
export async function buscarPorId(req, res) {
  res.json(formatarLivro(await buscarOuFalhar(lerId(req.params.id))));
}

// POST /livros (precisa de login)
export async function criar(req, res) {
  const dados = normalizar(req.body);
  validarLivro(dados);
  await conferirGenero(dados.generoId);
  try {
    const novo = await prisma.livro.create({ data: montarDados(dados), include: incluir });
    res.status(201).json(formatarLivro(novo));
  } catch (erro) {
    tratarIsbnRepetido(erro);
  }
}

// PUT /livros/:id (precisa de login)
export async function atualizar(req, res) {
  const id = lerId(req.params.id);
  const atual = await buscarOuFalhar(id);
  const dados = normalizar(req.body);
  validarLivro(dados, true);
  await conferirGenero(dados.generoId);
  try {
    const atualizado = await prisma.livro.update({
      where: { id },
      data: montarDados(dados, atual.status),
      include: incluir,
    });
    res.json(formatarLivro(atualizado));
  } catch (erro) {
    tratarIsbnRepetido(erro);
  }
}

// DELETE /livros/:id (precisa de login)
export async function excluir(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  await prisma.livro.delete({ where: { id } });
  res.status(204).send();
}

// PATCH /livros/:id/status (precisa de login): marcar emprestado / disponível (RF10)
// Aceita { "disponivel": true } ou { "status": "emprestado" }.
export async function alterarStatus(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  const { disponivel, status } = req.body ?? {};
  let novoStatus = status;
  if (novoStatus === undefined && typeof disponivel === 'boolean') {
    novoStatus = disponivel ? 'disponivel' : 'emprestado';
  }
  if (!STATUS_VALIDOS.includes(novoStatus)) {
    throw new ErroApi(400, 'Dados inválidos', ['envie disponivel (true ou false) ou status']);
  }
  const atualizado = await prisma.livro.update({
    where: { id },
    data: { status: novoStatus },
    include: incluir,
  });
  res.json(formatarLivro(atualizado));
}