import { ErroApi } from '../erros.js';

export const STATUS_VALIDOS = ['disponivel', 'emprestado', 'indisponivel'];

const eTexto = (v) => typeof v === 'string';
const vazio = (v) => v === undefined || v === null || v === '';

// O front manda genero_id, capa_url e disponivel (os nomes do guia do projeto).
// O banco usa generoId, capaUrl e status. Esta função traduz a entrada UMA vez, aqui.
// (Os nomes antigos generoId, capaUrl e status continuam funcionando no Postman.)
export function normalizar(corpo = {}) {
  const dados = { ...corpo };
  if (dados.genero_id !== undefined) dados.generoId = dados.genero_id;
  if (dados.capa_url !== undefined) dados.capaUrl = dados.capa_url;
  return dados;
}

export function validarLivro(dados, parcial = false) {
  const erros = [];
  const anoAtual = new Date().getFullYear();

  if (!parcial || dados.titulo !== undefined) {
    if (!eTexto(dados.titulo) || dados.titulo.trim() === '') {
      erros.push('titulo é obrigatório e precisa ser um texto');
    }
  }
  if (!parcial || dados.autor !== undefined) {
    if (!eTexto(dados.autor) || dados.autor.trim() === '') {
      erros.push('autor é obrigatório e precisa ser um texto');
    }
  }
  if (!parcial || dados.generoId !== undefined) {
    if (!Number.isInteger(dados.generoId) || dados.generoId <= 0) {
      erros.push('genero_id é obrigatório e precisa ser um número inteiro');
    }
  }
  if (!vazio(dados.ano)) {
    if (!Number.isInteger(dados.ano) || dados.ano < 1500 || dados.ano > anoAtual) {
      erros.push(`ano precisa ser um número inteiro entre 1500 e ${anoAtual}`);
    }
  }
  if (!vazio(dados.isbn)) {
    if (!eTexto(dados.isbn) || !/^(\d{10}|\d{13})$/.test(dados.isbn)) {
      erros.push('isbn precisa ser um texto com 10 ou 13 dígitos');
    }
  }
  if (!vazio(dados.sinopse) && !eTexto(dados.sinopse)) {
    erros.push('sinopse precisa ser um texto');
  }
  if (!vazio(dados.capaUrl) && !eTexto(dados.capaUrl)) {
    erros.push('capa_url precisa ser um texto');
  }
  if (dados.disponivel !== undefined && typeof dados.disponivel !== 'boolean') {
    erros.push('disponivel precisa ser true ou false');
  }
  if (dados.status !== undefined && !STATUS_VALIDOS.includes(dados.status)) {
    erros.push(`status precisa ser: ${STATUS_VALIDOS.join(', ')}`);
  }

  if (erros.length > 0) {
    throw new ErroApi(400, 'Dados inválidos', erros);
  }
}

function decidirStatus(dados, statusAtual) {
  if (dados.status !== undefined) return dados.status;
  if (typeof dados.disponivel !== 'boolean') return undefined;
  if (dados.disponivel) return 'disponivel';
  return statusAtual && statusAtual !== 'disponivel' ? statusAtual : 'emprestado';
}

export function montarDados(dados, statusAtual) {
  const limpar = (v) => (typeof v === 'string' ? v.trim() || null : v);
  return {
    titulo: typeof dados.titulo === 'string' ? dados.titulo.trim() : undefined,
    autor: typeof dados.autor === 'string' ? dados.autor.trim() : undefined,
    isbn: limpar(dados.isbn),
    ano: dados.ano === '' ? null : dados.ano,
    sinopse: limpar(dados.sinopse),
    capaUrl: limpar(dados.capaUrl),
    status: decidirStatus(dados, statusAtual),
    generoId: dados.generoId,
  };
}

export function lerId(texto) {
  const id = Number(texto);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErroApi(400, 'O id precisa ser um número inteiro positivo');
  }
  return id;
}