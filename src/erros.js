// erros.js: erro com código HTTP, para usar com throw nos controllers.
// Exemplo: throw new ErroApi(404, 'Livro não encontrado');
export class ErroApi extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
    this.detalhes = detalhes;
  }
}