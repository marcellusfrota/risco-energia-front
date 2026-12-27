// Cópia do site para abrir "Estou sem luz" e os direitos sem internet. Roda no navegador, separado da
// página. O gerador (scripts/offline.mjs) põe antes deste texto a constante COPY: { name, files, pages }.
// Não guarda resposta da API nem nada de quem visita, e não envia nada.
const PREFIX = 'luzometro-';
const HOME = '/';
const PLAIN_HTML = '<html lang="pt-BR">';
/** Espera pela rede nas páginas que temos guardadas. */
const LIMIT_MS = 4000;

const openCopy = () => caches.open(COPY.name);

/** Guarda a versão inteira ou nada: em caso de falha, a cópia anterior continua valendo. */
async function save() {
  // 'reload' passa por cima do cache do navegador. Logo depois de uma publicação, a rede ainda pode
  // entregar a página da versão anterior, que pede outros arquivos: aí a troca fica para a próxima visita.
  const home = await fetch(HOME, { cache: 'reload' });
  const html = await home.clone().text();
  const [code, style] = COPY.files;
  if (!home.ok || !html.includes(code) || !html.includes(style)) {
    throw new Error('A página inicial ainda não é a desta versão.');
  }
  const copy = await openCopy();
  try {
    await copy.addAll(COPY.files);
    await copy.put(HOME, home);
  } catch (error) {
    await caches.delete(COPY.name);
    throw error;
  }
}

async function removeOldCopies() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== COPY.name).map((name) => caches.delete(name)));
}

/** A cópia da página inicial com a marca da página pedida, como nas páginas estáticas; nula se não houver cópia. */
async function savedPage(mark) {
  const home = await (await openCopy()).match(HOME, { ignoreVary: true });
  if (!home) return null;
  const html = (await home.text()).replace(PLAIN_HTML, `<html lang="pt-BR"${mark}>`);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

function withLimit(network) {
  return Promise.race([
    network,
    new Promise((_, reject) => { setTimeout(() => { reject(new Error('A rede demorou.')); }, LIMIT_MS); }),
  ]);
}

/**
 * Rede primeiro, para o contato mostrado ser o mais novo. O limite de tempo só vale nas páginas que a
 * cópia tem: uma cidade com conexão lenta espera, e só cai na página inicial se a rede falhar.
 */
async function openPage(request, pathname) {
  const mark = COPY.pages[pathname.replace(/(.)\/$/, '$1')];
  const network = fetch(request);
  try {
    return await (mark === undefined ? network : withLimit(network));
  } catch {
    return (await savedPage(mark ?? '')) ?? network;
  }
}

async function openFile(request, pathname) {
  return (await (await openCopy()).match(pathname, { ignoreVary: true })) ?? fetch(request);
}

self.addEventListener('install', (event) => {
  event.waitUntil(save().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(removeOldCopies());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin) return;
  if (request.mode === 'navigate') event.respondWith(openPage(request, pathname));
  else if (COPY.files.includes(pathname)) event.respondWith(openFile(request, pathname));
});
