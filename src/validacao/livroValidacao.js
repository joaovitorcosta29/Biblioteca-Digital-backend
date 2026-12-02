import { ErroApi } from '../erros.js';

export const STATUS_VALIDOS = ['disponivel', 'emprestado', 'indisponivel'];

const eTexto = (v) => typeof v === 'string';
const vazio = (v) => v === undefined || v === null || v === '';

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
      erros.push('generoId é obrigatório e precisa ser um número inteiro');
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
    erros.push('capaUrl precisa ser um texto');
  }
  if (dados.status !== undefined && !STATUS_VALIDOS.includes(dados.status)) {
    erros.push(`status precisa ser: ${STATUS_VALIDOS.join(', ')}`);
  }

  if (erros.length > 0) {
    throw new ErroApi(400, 'Dados inválidos', erros);
  }
}

export function montarDados(dados) {
  const limpar = (v) => (typeof v === 'string' ? v.trim() || null : v);
  const dadosLivro = {
    titulo: typeof dados.titulo === 'string' ? dados.titulo.trim() : undefined,
    autor: typeof dados.autor === 'string' ? dados.autor.trim() : undefined,
    isbn: limpar(dados.isbn),
    ano: dados.ano === '' ? null : dados.ano,
    sinopse: limpar(dados.sinopse),
    capaUrl: limpar(dados.capaUrl),
    status: dados.status,
    generoId: dados.generoId,
  };
  return dadosLivro;
}

export function lerId(texto) {
  const id = Number(texto);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErroApi(400, 'O id precisa ser um número inteiro positivo');
  }
  return id;
}