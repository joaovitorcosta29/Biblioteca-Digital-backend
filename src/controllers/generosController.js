// Controller de gêneros: os dados vêm do banco (Prisma).
import { prisma } from '../lib/prisma.js';

// GET /api/generos
export async function listarGeneros(req, res) {
  const generos = await prisma.genero.findMany({ orderBy: { id: 'asc' } });
  res.json(generos);
}

// GET /api/generos/:id
export async function buscarGeneroPorId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ erro: 'O id precisa ser um número' });
  }
  const genero = await prisma.genero.findUnique({ where: { id } });
  if (!genero) {
    return res.status(404).json({ erro: 'Gênero não encontrado' });
  }
  res.json(genero);
}