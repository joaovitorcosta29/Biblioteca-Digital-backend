import { Router } from 'express';
import {
  listar,
  buscarPorId,
  criar,
  atualizar,
  excluir,
} from '../controllers/livrosController.js';

const router = Router();

router.get('/livros', listar);
router.get('/livros/:id', buscarPorId);
router.post('/livros', criar);
router.put('/livros/:id', atualizar);
router.delete('/livros/:id', excluir);

export default router;