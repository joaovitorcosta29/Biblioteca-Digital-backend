// Controller de gêneros: listar e cadastrar.
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';

// GET /api/generos
export async function listar(req, res) {
  const generos = await prisma.genero.findMany({ orderBy: { nome: 'asc' } });
  res.json(generos);
}

// POST /api/generos (precisa de login)
export async function criar(req, res) {
  const nome = req.body?.nome;
  if (typeof nome !== 'string' || nome.trim() === '') {
    throw new ErroApi(400, 'Dados inválidos', ['nome é obrigatório e precisa ser um texto']);
  }
  const novo = await prisma.genero.create({ data: { nome: nome.trim() } });
  res.status(201).json(novo);
}