// Controller de usuários: os dados vêm do banco (Prisma).
// O senhaHash nunca é devolvido na resposta.
import { prisma } from '../lib/prisma.js';

const camposPublicos = { id: true, nome: true, email: true, criadoEm: true };

// GET /api/usuarios
export async function listarUsuarios(req, res) {
  const usuarios = await prisma.usuario.findMany({
    select: camposPublicos,
    orderBy: { id: 'asc' },
  });
  res.json(usuarios);
}

// GET /api/usuarios/:id
export async function buscarUsuarioPorId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ erro: 'O id precisa ser um número' });
  }
  const usuario = await prisma.usuario.findUnique({
    where: { id },
    select: camposPublicos,
  });
  if (!usuario) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }
  res.json(usuario);
}