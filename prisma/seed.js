// prisma/seed.js: preenche generos e alguns livros de exemplo.
// Rode com: npm run seed  (pode rodar mais de uma vez: não duplica)
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const generos = ['Romance', 'Fantasia', 'Tecnologia', 'Ficção científica'];

const livros = [
  { titulo: 'Dom Casmurro', autor: 'Machado de Assis', isbn: '9788535910663', ano: 1899, genero: 'Romance' },
  { titulo: 'O Hobbit', autor: 'J. R. R. Tolkien', isbn: '9788595084742', ano: 1937, status: 'emprestado', genero: 'Fantasia' },
  { titulo: 'Código Limpo', autor: 'Robert C. Martin', isbn: '9788576082675', ano: 2008, genero: 'Tecnologia' },
  { titulo: 'Capitães da Areia', autor: 'Jorge Amado', isbn: '9788535914061', ano: 1937, status: 'indisponivel', genero: 'Romance' },
  { titulo: 'Duna', autor: 'Frank Herbert', isbn: '9788576573135', ano: 1965, genero: 'Ficção científica' },
];

for (const nome of generos) {
  await prisma.genero.upsert({ where: { nome }, update: {}, create: { nome } });
}

for (const { genero: nomeGenero, ...livro } of livros) {
  const genero = await prisma.genero.findUnique({ where: { nome: nomeGenero } });
  await prisma.livro.upsert({
    where: { isbn: livro.isbn },
    update: {},
    create: { ...livro, generoId: genero.id },
  });
}

console.log('Generos:', generos.join(', '));
console.log('Livros cadastrados:', livros.length);
await prisma.$disconnect();