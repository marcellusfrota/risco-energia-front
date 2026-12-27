// Envio de um lote ao S3: copia os arquivos para uma pasta de montagem, cada um no caminho da
// própria chave, e manda a pasta inteira num comando só. A AWS CLI envia vários ao mesmo tempo;
// abrir um programa para cada arquivo levava de 40 a 50 minutos (2026-12-27).
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** Monta o lote em `stage`: `dist/cidade/sobral/index.html` vira `<stage>/cidade/sobral`. */
export function stageBatch({ items }, dist, stage) {
  for (const { file, key } of items) {
    const target = join(stage, ...key.split('/'));
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(dist, ...file.split('/')), target);
  }
}

export function copyArgs({ contentType, cacheControl }, { stage, bucket, region }) {
  return [
    's3', 'cp', stage, `s3://${bucket}/`, '--recursive', '--region', region,
    '--content-type', contentType, '--cache-control', cacheControl, '--only-show-errors',
  ];
}

/** Envia o lote já montado; devolve se todos os arquivos chegaram. */
export function sendBatch(aws, batch, target) {
  return spawnSync(aws, copyArgs(batch, target), { stdio: 'inherit' }).status === 0;
}
