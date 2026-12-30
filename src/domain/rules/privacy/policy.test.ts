import { describe, expect, it } from 'vitest';
import { POLICY_LEAD, POLICY_SECTIONS } from './policy.ts';
import { policySummary } from './policySummary.ts';

const text = [POLICY_LEAD, ...POLICY_SECTIONS.flatMap((section) => section.text)].join(' ');

describe('política de privacidade', () => {
  it('diz o que fica registrado, por quanto tempo e que não identifica ninguém', () => {
    expect(text).toMatch(/data, a hora e o que foi buscado/);
    expect(text).toMatch(/Não registramos quem buscou/);
    expect(text).toMatch(/apagado depois de 14 dias/);
  });

  it('conta da cópia no dispositivo, sem prometer que nada fica guardado, e ensina a apagar', () => {
    expect(text).toMatch(/guarda no seu dispositivo uma cópia das próprias páginas/);
    expect(text).toMatch(/A cópia não tem dados seus/);
    expect(text).toMatch(/remova o aplicativo, se instalou, e limpe os dados do site no navegador/);
    expect(text).not.toMatch(/não guarda nada no seu navegador/);
  });

  it('conta tudo o que a calculadora guarda no dispositivo, e ensina a apagar', () => {
    expect(text).toMatch(/calculadora de energia solar guarda no seu dispositivo o que você preencheu: a cidade, a distribuidora, os aparelhos, os equipamentos, o preço da energia e o orçamento/);
    expect(text).toMatch(/A lista, os preços e o orçamento não são enviados/);
    expect(text).toMatch(/Para apagar, limpe os dados do site no navegador/);
  });

  it('conta da distribuidora e da cidade lembradas e diz que a hora da queda não sai da página', () => {
    expect(text).toMatch(/guarda no seu dispositivo qual foi, para abrir a mesma na próxima vez/);
    expect(text).toMatch(/Se você pedir a chance de a luz voltar, ele guarda também a cidade/);
    expect(text).toMatch(/A hora em que a sua luz caiu não é guardada nem enviada/);
  });

  it('conta que as vendas e o horário do negócio não saem da página', () => {
    expect(text).toMatch(/"Prepare seu negócio", a conta é feita no seu dispositivo/);
    expect(text).toMatch(/As vendas, os custos e o horário não são guardados nem enviados/);
  });

  it('cobre o conector, as empresas que hospedam, a loja e o formulário', () => {
    expect(POLICY_SECTIONS.map((section) => section.title)).toEqual([
      'No site', 'No Claude e em outros assistentes', 'Outras empresas', 'O que não fazemos', 'Dúvidas e pedidos',
    ]);
    expect(text).toMatch(/Não guardamos as perguntas nem quem perguntou/);
    expect(text).toMatch(/endereço de internet \(IP\)/);
    expect(text).toMatch(/fora do Brasil/);
    expect(text).toMatch(/formulário de anunciantes é do Google/);
  });

  it('fala com quem usa o site: sem nome de fornecedor nem jargão nosso', () => {
    expect(text).not.toMatch(/Cloudflare|AWS|Amazon|Lambda|servidor MCP|log\b/i);
  });

  it('a página estática traz o mesmo texto, com a data', () => {
    const summary = policySummary();
    expect(summary.heading).toBe('Política de privacidade');
    const html = summary.paragraphs.join(' ');
    for (const section of POLICY_SECTIONS) for (const paragraph of section.text) expect(html).toContain(paragraph);
    expect(html).toContain('30/12/2026');
    expect(html).toContain('contato@luzometro.com.br');
  });
});
