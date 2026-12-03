export function formatarLivro(livro) {
  if (!livro) return livro;
  const { capaUrl, generoId, genero, ...resto } = livro;
  return {
    ...resto,
    capa_url: capaUrl,
    genero_id: generoId,
    genero: genero ? genero.nome : null,
    disponivel: livro.status === 'disponivel',
  };
}