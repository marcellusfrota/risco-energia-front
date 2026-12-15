// Grava a malha municipal de um estado no formato do mapa (D-044).
//
// O antivírus intercepta o TLS e o Node não confia na raiz dele; por isso os arquivos são baixados
// com o curl (que usa o repositório de certificados do Windows) e só depois lidos aqui:
//
//   curl -s -o malha.svg "https://servicodados.ibge.gov.br/api/v3/malhas/estados/23?formato=image/svg%2Bxml&intrarregiao=municipio&qualidade=minima&periodo=2022"
//   curl -s -o nomes.json "https://servicodados.ibge.gov.br/api/v1/localidades/estados/23/municipios"
//   node scripts/malha.mjs --uf 23 --svg malha.svg --nomes nomes.json --acesso 2026-12-15 --saida src/ui/charts/maps/ceara.json
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { svgToGeometry } from './malha-svg.mjs';

const { values } = parseArgs({
  options: {
    uf: { type: 'string' },
    svg: { type: 'string' },
    nomes: { type: 'string' },
    acesso: { type: 'string' },
    saida: { type: 'string' },
  },
});
const { uf, svg, nomes, acesso, saida } = values;
if (!uf || !svg || !nomes || !acesso || !saida) {
  console.error('Uso: node scripts/malha.mjs --uf 23 --svg malha.svg --nomes nomes.json --acesso AAAA-MM-DD --saida arquivo.json');
  process.exit(1);
}

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const svgBytes = readFileSync(svg);
const namesBytes = readFileSync(nomes);
const geometry = svgToGeometry(svgBytes.toString('utf8'), JSON.parse(namesBytes.toString('utf8')));
const source = {
  credit: 'IBGE, Malha Municipal 2022',
  accessed: acesso,
  files: [
    {
      url: `https://servicodados.ibge.gov.br/api/v3/malhas/estados/${uf}?formato=image/svg%2Bxml&intrarregiao=municipio&qualidade=minima&periodo=2022`,
      sha256: sha256(svgBytes),
    },
    { url: `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`, sha256: sha256(namesBytes) },
  ],
};
writeFileSync(saida, `${JSON.stringify({ source, ...geometry })}\n`);
console.log(`${geometry.municipalities.length} municípios gravados em ${saida}`);
