// Controller de livros: as regras de cada operação. Os dados vêm do banco (Prisma).
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { STATUS_VALIDOS, validarLivro, montarDados, lerId } from '../validacao/livroValidacao.js';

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
    throw new ErroApi(400, 'Dados inválidos', ['generoId não existe']);
  }
}

// GET /api/livros  (opcional: ?genero=ID)
export async function listar(req, res) {
  const where = {};
  if (req.query.genero !== undefined) {
    where.generoId = lerId(req.query.genero);
  }
  const livros = await prisma.livro.findMany({ where, include: incluir, orderBy: { id: 'asc' } });
  res.json(livros);
}

// GET /api/livros/:id
export async function buscarPorId(req, res) {
  res.json(await buscarOuFalhar(lerId(req.params.id)));
}

// POST /api/livros (precisa de login)
export async function criar(req, res) {
  const dados = req.body ?? {};
  validarLivro(dados);
  await conferirGenero(dados.generoId);
  const novo = await prisma.livro.create({ data: montarDados(dados), include: incluir });
  res.status(201).json(novo);
}

// PUT /api/livros/:id (precisa de login)
export async function atualizar(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  const dados = req.body ?? {};
  validarLivro(dados, true);
  await conferirGenero(dados.generoId);
  const atualizado = await prisma.livro.update({
    where: { id },
    data: montarDados(dados),
    include: incluir,
  });
  res.json(atualizado);
}

// DELETE /api/livros/:id (precisa de login)
export async function excluir(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  await prisma.livro.delete({ where: { id } });
  res.status(204).send();
}

// PATCH /api/livros/:id/status (precisa de login): marcar emprestado / disponível
export async function alterarStatus(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  const status = req.body?.status;
  if (!STATUS_VALIDOS.includes(status)) {
    throw new ErroApi(400, 'Dados inválidos', [`status precisa ser: ${STATUS_VALIDOS.join(', ')}`]);
  }
  const atualizado = await prisma.livro.update({ where: { id }, data: { status }, include: incluir });
  res.json(atualizado);
}