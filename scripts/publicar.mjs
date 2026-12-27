// Publica o front no bucket do S3: build apontando para a API de produção e envio em lotes, cada
// um com o tipo e o Cache-Control certos. Os assets (nomes com hash) vão primeiro e o
// index.html e o sw.js por último, para a página nova nunca pedir um arquivo que ainda não chegou. Depois
// do build, grava a cópia para uso sem internet (offline.mjs) e gera as páginas estáticas dos lugares,
// o sitemap.xml e a lista do llms.txt (paginas.mjs).
// Com --limpar, depois do envio, apaga de assets/ o que saiu do build e tem 7 dias ou mais
// (staleAssets); abas abertas com um index.html mais novo que isso continuam achando os assets.
// Com --desligar-offline, publica o botão de emergência: os aparelhos apagam a cópia do site.
//
// Uso, na pasta front/:  npm run publicar -- --bucket <bucket do front> [--limpar] [--desligar-offline]
// A AWS CLI usa a sessão do `aws login`. Se ela não estiver no PATH, aponte AWS_CLI para ela.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';
import { OUTAGE_GUIDES } from '../src/domain/rules/outage/guides/index.ts';
import { RIGHT_TOPICS } from '../src/domain/rules/rights/topics.ts';
import { writeWorker } from './offline.mjs';
import { generatePages } from './paginas.mjs';
import { API_URL, batchUploads, builtApiUrls, planUploads, reviewWarning, staleAssets } from './publish-plan.mjs';
import { sendBatch, stageBatch } from './send-batch.mjs';

const DIST = 'dist';
// Pasta de montagem dos lotes: fixa e fora do Git, refeita a cada publicação.
const STAGE = join('node_modules', '.cache', 'publicar');
const REGION = 'sa-east-1';
const BUCKET_NAME = /^luzometro-front-[0-9a-f]+$/;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function readBucket(args) {
  const index = args.indexOf('--bucket');
  const bucket = index >= 0 ? args[index + 1] : undefined;
  if (!bucket || !BUCKET_NAME.test(bucket)) fail('Informe o bucket do front: --bucket luzometro-front-<sufixo>.');
  return bucket;
}

function build() {
  // As variáveis do processo valem mais que os arquivos .env do Vite (o .env.local aponta para 127.0.0.1).
  const env = { ...process.env, VITE_API_URL: API_URL };
  const result = spawnSync('npm run build', { shell: true, stdio: 'inherit', env });
  if (result.status !== 0) fail('O build falhou; nada foi enviado.');
}

function checkBuild() {
  if (!existsSync(join(DIST, 'index.html'))) fail('O build não gerou dist/index.html; nada foi enviado.');
  const assets = join(DIST, 'assets');
  const code = readdirSync(assets)
    .filter((name) => name.endsWith('.js'))
    .map((name) => readFileSync(join(assets, name), 'utf8'))
    .join(' ');
  const urls = builtApiUrls(code);
  if (urls.length !== 1 || urls[0] !== API_URL) {
    fail(`O build aponta para ${urls.join(', ') || 'nenhum endereço'}, e não só para ${API_URL}; nada foi enviado.`);
  }
}

function listFiles() {
  return readdirSync(DIST, { recursive: true })
    .filter((path) => statSync(join(DIST, path)).isFile())
    .map((path) => path.split(sep).join('/'));
}

const aws = () => process.env.AWS_CLI || 'aws';

const resetStage = () => { rmSync(STAGE, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); };

function uploadAll(bucket, uploads) {
  resetStage();
  // Monta tudo antes do primeiro envio: se faltar disco ou permissão, nada foi enviado ainda.
  const batches = batchUploads(uploads).map((batch, index) => ({ batch, stage: join(STAGE, String(index)) }));
  for (const { batch, stage } of batches) stageBatch(batch, DIST, stage);
  for (const { batch, stage } of batches) {
    const label = `${batch.items.length} de ${batch.contentType}`;
    if (!sendBatch(aws(), batch, { stage, bucket, region: REGION })) {
      fail(`O envio de ${label} falhou. Rode de novo: repetir o envio não estraga o que já chegou.`);
    }
    console.log(`Enviados: ${label}.`);
  }
  resetStage();
}

function listRemoteAssets(bucket) {
  const args = [
    's3api', 'list-objects-v2', '--bucket', bucket, '--prefix', 'assets/', '--region', REGION,
    '--query', 'Contents[].{key: Key, lastModified: LastModified}', '--output', 'json',
  ];
  const result = spawnSync(aws(), args, { encoding: 'utf8' });
  if (result.status !== 0) fail(`A listagem dos assets falhou; nada foi apagado.\n${result.stderr}`);
  return JSON.parse(result.stdout.trim() || 'null') ?? [];
}

function clean(bucket, builtKeys) {
  const stale = staleAssets(listRemoteAssets(bucket), builtKeys, new Date());
  for (const key of stale) {
    const result = spawnSync(aws(), ['s3', 'rm', `s3://${bucket}/${key}`, '--region', REGION, '--only-show-errors'], { stdio: 'inherit' });
    if (result.status !== 0) fail(`A remoção de ${key} falhou. O site não é afetado; rode de novo depois.`);
  }
  console.log(`${stale.length} assets antigos apagados.`);
}

const args = process.argv.slice(2);
const bucket = readBucket(args);
const warning = reviewWarning([...OUTAGE_GUIDES, ...RIGHT_TOPICS.map((topic) => ({ name: topic.title, checkedOn: topic.checkedOn }))], new Date());
if (warning !== null) console.warn(warning);
build();
checkBuild();
writeWorker(DIST, { off: args.includes('--desligar-offline') });
console.log(`${await generatePages({ api: API_URL, dist: DIST })} páginas estáticas geradas.`);
const uploads = planUploads(listFiles());
uploadAll(bucket, uploads);
console.log(`${uploads.length} arquivos enviados para s3://${bucket}.`);
if (args.includes('--limpar')) clean(bucket, uploads.map((item) => item.key));
