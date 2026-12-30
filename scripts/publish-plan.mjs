// Plano do envio do build ao S3: chave, tipo e Cache-Control de cada arquivo, em ordem.
// Os tipos vêm de uma tabela fixa, sem depender do palpite da AWS CLI pela extensão.

import { overdueNames, REVIEW_DAYS } from '../src/domain/rules/outage/review.ts';

export const API_URL = 'https://api.luzometro.com.br';

/** Aviso de contatos de falta de luz ou regras da ANEEL sem conferência há mais de 90 dias; nulo se estiverem em dia. */
export function reviewWarning(items, today) {
  const names = overdueNames(items, today);
  if (names.length === 0) return null;
  return `Atenção: contatos ou regras conferidos há mais de ${REVIEW_DAYS} dias: ${names.join(', ')}. Confira nas fontes e atualize a data.`;
}

// O Vite grava o import.meta.env como objeto literal: VITE_API_URL:`...` (o minificador
// pode usar crase, aspas simples ou duplas). Exemplos em mensagens de erro não casam.
const BUILT_API_URL = /VITE_API_URL:(["'`])([^"'`]*)\1/g;

/** Endereços da API gravados no build, sem repetição, na ordem em que aparecem. */
export function builtApiUrls(code) {
  return [...new Set(Array.from(code.matchAll(BUILT_API_URL), (match) => match[2]))];
}

const IMMUTABLE = 'public, max-age=31536000, immutable';
const SHORT = 'public, max-age=60';

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

function extensionOf(key) {
  const name = key.slice(key.lastIndexOf('/') + 1);
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot).toLowerCase() : '';
}

/** Arquivos que só sobem depois de todo o resto: a página nova e, com ela no ar, a cópia para uso sem internet. */
const LAST = ['index.html', 'sw.js'];

function uploadOrder(key) {
  if (key.startsWith('assets/')) return 0;
  return LAST.includes(key) ? 2 + LAST.indexOf(key) : 1;
}

function byKey(a, b) {
  if (a.key === b.key) return 0;
  return a.key < b.key ? -1 : 1;
}

// Páginas estáticas: dist/<pasta>/<slug>/index.html sobe como <pasta>/<slug>, sem extensão. As
// pastas são as dos lugares (cidade, estado), as das distribuidoras (distribuidora, distribuidoras) e a
// de quem está sem luz, que também tem a própria página: dist/sem-luz/index.html sobe como sem-luz.
// As páginas de um endereço só (tempo de volta, calculadora solar, a do negócio, o relatório do município, comparar cidades, taxação do sol, distribuidoras, direitos, mcp, empresas, prefeituras, sobre e privacidade) sobem do mesmo jeito.
const STATIC_PAGE = /^((?:cidade|estado|distribuidora|distribuidoras|sem-luz)\/[^/]+|sem-luz|distribuidoras|tempo-sem-luz|calculadora-solar|prepare-seu-negocio|relatorio-do-municipio|comparar-cidades|taxacao-do-sol|direitos|mcp|empresas|prefeituras|sobre|privacidade)\/index\.html$/;

/**
 * Recebe os caminhos dos arquivos de dist/, já com "/", e devolve os envios ({ file, key, ... }):
 * primeiro os assets (nomes com hash, cache de um ano), depois os demais e, por último, o
 * index.html e o sw.js (cache curto).
 */
export function planUploads(files) {
  return files
    .map((file) => {
      const key = STATIC_PAGE.exec(file)?.[1] ?? file;
      const contentType = CONTENT_TYPES[extensionOf(file)];
      if (!contentType) throw new Error(`Arquivo sem tipo conhecido no build: ${file}`);
      const cacheControl = key.startsWith('assets/') ? IMMUTABLE : SHORT;
      return { file, key, contentType, cacheControl };
    })
    .sort((a, b) => uploadOrder(a.key) - uploadOrder(b.key) || byKey(a, b));
}

const isInside = (key, folder) => key.startsWith(`${folder}/`);

/**
 * Junta os envios de planUploads em lotes, na mesma ordem: um lote só mistura arquivos da mesma
 * etapa, do mesmo tipo e do mesmo cache. Uma página que também é pasta (`sem-luz` e
 * `sem-luz/enel-ce`) fica em outro lote, porque no disco as duas não cabem no mesmo lugar.
 */
export function batchUploads(uploads) {
  const batches = [];
  for (const upload of uploads) {
    const { key, contentType, cacheControl } = upload;
    const stage = uploadOrder(key);
    const batch = batches.find((candidate) =>
      candidate.stage === stage
      && candidate.contentType === contentType
      && candidate.cacheControl === cacheControl
      && !candidate.items.some((item) => isInside(key, item.key) || isInside(item.key, key)));
    if (batch) batch.items.push(upload);
    else batches.push({ stage, contentType, cacheControl, items: [upload] });
  }
  return batches.map(({ contentType, cacheControl, items }) => ({ contentType, cacheControl, items }));
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Assets do bucket que podem sair: só em assets/, fora do build novo e enviados há `minAgeDays`
 * dias ou mais (abas abertas há menos tempo ainda podem pedir os nomes antigos). Em ordem de chave.
 * `remote` traz { key, lastModified } da listagem do S3.
 */
export function staleAssets(remote, builtKeys, now, minAgeDays = 7) {
  const built = new Set(builtKeys);
  const limit = now.getTime() - minAgeDays * DAY_MS;
  return remote
    .filter(({ key, lastModified }) => key.startsWith('assets/') && !built.has(key) && new Date(lastModified).getTime() <= limit)
    .map(({ key }) => key)
    .sort();
}
