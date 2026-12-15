/**
 * Converte o SVG da API de malhas do IBGE (um `<path id="<código IBGE>">` por município) no
 * formato que o mapa do front lê. Função pura, para teste; o arquivo é lido em `malha.mjs`.
 */
export function svgToGeometry(svg, names) {
  const viewBox = /<svg[^>]*\sviewBox="([^"]+)"/.exec(svg)?.[1];
  const transform = /<g[^>]*\stransform="([^"]+)"/.exec(svg)?.[1];
  if (!viewBox || !transform) throw new Error('SVG sem viewBox ou sem transform no grupo dos municípios');
  const byCode = new Map(names.map((n) => [String(n.id), n.nome]));
  const municipalities = [...svg.matchAll(/<path id="(\d{7})" d="([^"]+)"/g)].map(([, code, d]) => {
    const name = byCode.get(code);
    if (!name) throw new Error(`município ${code} da malha sem nome na lista do IBGE`);
    return { code, name, d };
  });
  if (municipalities.length === 0) throw new Error('nenhum município encontrado no SVG');
  municipalities.sort((a, b) => a.code.localeCompare(b.code));
  return { viewBox, transform, municipalities };
}
