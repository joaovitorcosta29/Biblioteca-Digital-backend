# API · Biblioteca Digital

Sistema de biblioteca online: o usuário se cadastra, faz login e gerencia o catálogo de livros, organizados por gênero, com controle de status (disponível ou não).

Projeto final do Curso Técnico em Desenvolvimento de Sistemas · SENAI.

API publicada: https://biblioteca-digital-backend-01ur.onrender.com/
Front-end: https://biblioteca-digital-gestao.vercel.app

## Tecnologias

Node.js 24 · Express · PostgreSQL (Neon) · Prisma · bcryptjs · JSON Web Token · Render

## Banco de dados

| Tabela | Campos |
|---|---|
| usuarios | id, nome, email (único), senhaHash, criadoEm |
| generos | id, nome (único) |
| livros | id, titulo, autor, isbn (único, opcional), ano, sinopse, capaUrl, status, generoId, criadoEm |

Cada item de generos tem vários livros (relacionamento 1:N pela chave estrangeira generoId). O `status` do livro começa como `disponivel`.

## Rotas

| Método | Rota | Login | Status |
|---|---|---|---|
| GET | /health | não | 200 |
| POST | /usuarios | não | 201, 400, 409 |
| POST | /login | não | 200, 400, 401 |
| GET | /api/auth/me | sim | 200, 401 |
| GET | /generos | não | 200 |
| POST | /generos | sim | 201, 400, 401, 409 |
| GET | /livros | não | 200 |
| GET | /livros?genero=ID | não | 200 |
| GET | /livros/:id | não | 200, 400, 404 |
| POST | /livros | sim | 201, 400, 401, 409 |
| PUT | /livros/:id | sim | 200, 400, 401, 404 |
| PATCH | /livros/:id/status | sim | 200, 400, 401, 404 |
| DELETE | /livros/:id | sim | 204, 400, 401, 404 |

As rotas do contrato do professor também funcionam com o prefixo `/api`: `/api/auth/cadastro`, `/api/auth/login`, `/api/generos` e `/api/livros`.

Rotas com login exigem o cabeçalho `Authorization: Bearer <token>`, com o token devolvido pelo login.

Exemplo de cadastro (POST /livros):

```json
{
  "titulo": "Dom Casmurro",
  "autor": "Machado de Assis",
  "isbn": "9788535910663",
  "ano": 1899,
  "sinopse": "Bentinho conta a história de seu amor por Capitu.",
  "capaUrl": "https://exemplo.com/capa.jpg",
  "generoId": 1
}
```

## Formato dos erros

Todo erro responde `{ "erro": "mensagem", "mensagem": "mensagem" }`. Erros de dados (400) trazem também `"detalhes": [ ... ]`.
400 dados inválidos · 401 sem login ou token inválido · 404 não encontrado · 409 valor repetido.

## Como rodar no computador ou no codespace

```
npm install
cp .env.example .env        # preencha DATABASE_URL e JWT_SECRET
npx prisma generate
npx prisma migrate dev
npm run dev
```

Na hospedagem (Render), configure as variáveis `DATABASE_URL` e `JWT_SECRET`.
