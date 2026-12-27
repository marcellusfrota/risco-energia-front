import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { batchUploads, planUploads } from './publish-plan.mjs';
import { copyArgs, stageBatch } from './send-batch.mjs';

let root;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'luzometro-envio-'));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

function write(path, text) {
  const target = join(root, 'dist', ...path.split('/'));
  mkdirSync(join(target, '..'), { recursive: true });
  writeFileSync(target, text);
}

describe('envio de um lote ao S3', () => {
  it('monta cada lote com os arquivos no caminho da chave, inclusive sem-luz, que é página e pasta', () => {
    const files = ['sem-luz/index.html', 'sem-luz/enel-ce/index.html', 'cidade/sobral/index.html', 'index.html'];
    for (const file of files) write(file, `conteúdo de ${file}`);
    batchUploads(planUploads(files)).forEach((batch, index) => {
      const stage = join(root, 'envio', String(index));
      stageBatch(batch, join(root, 'dist'), stage);
      for (const { file, key } of batch.items) {
        expect(readFileSync(join(stage, ...key.split('/')), 'utf8')).toBe(`conteúdo de ${file}`);
      }
    });
  });

  it('manda a pasta inteira num comando só, com o tipo e o cache do lote', () => {
    const [batch] = batchUploads(planUploads(['cidade/sobral/index.html']));
    expect(copyArgs(batch, { stage: 'envio/0', bucket: 'luzometro-front-abc', region: 'sa-east-1' })).toEqual([
      's3', 'cp', 'envio/0', 's3://luzometro-front-abc/', '--recursive', '--region', 'sa-east-1',
      '--content-type', 'text/html; charset=utf-8', '--cache-control', 'public, max-age=60', '--only-show-errors',
    ]);
  });
});
