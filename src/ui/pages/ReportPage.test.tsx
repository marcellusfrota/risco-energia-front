import { act, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataUnavailableError } from '../../application/errors.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { dfGateway } from '../../test/fixtures-df.ts';
import { cacapava } from '../../test/fixtures-sp.ts';
import { fortaleza } from '../../test/fixtures.ts';
import { askReport, cityField, findCityField, findSheet, openReport, paper, press, querySheet, REPORT, typeCity } from '../../test/reportPage.tsx';

const FORTALEZA = 'Falta de luz em Fortaleza (CE)';
const SAO_PAULO = 'Falta de luz em São Paulo (SP)';

beforeEach(async () => {
  // Como em BusinessPage.test.tsx: o hashchange atrasado da limpeza comum sai do caminho antes.
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

describe('Relatório do município: a escolha', () => {
  it('abre só com a escolha, em "Para prefeituras"', async () => {
    openReport();
    expect(await findCityField()).toHaveValue('');
    expect(screen.getByRole('heading', { level: 1, name: 'Relatório do município' })).toBeInTheDocument();
    expect(document.title).toBe('Relatório do município · Luzômetro');
    expect(within(screen.getByRole('main')).getByText('Para prefeituras')).toBeInTheDocument();
    expect(querySheet()).not.toBeInTheDocument();
    expect(paper()).toEqual([]);
  });

  it('"Ver relatório" leva ao endereço da cidade, e a folha recebe o foco', async () => {
    openReport();
    await findCityField();
    askReport('fortaleza');
    expect(await findSheet(FORTALEZA)).toHaveFocus();
    expect(window.location.hash).toBe('#relatorio=2304400');
    expect(cityField()).toHaveValue('Fortaleza (CE)');
  });

  it('aberto pelo endereço, o campo já traz a cidade e o foco não se move', async () => {
    openReport('#relatorio=2304400');
    await findSheet(FORTALEZA);
    expect(cityField()).toHaveValue('Fortaleza (CE)');
    expect(document.body).toHaveFocus();
    // O navegador usa este título como nome do PDF.
    expect(document.title).toBe('Relatório de Fortaleza (CE) · Luzômetro');
  });

  it('mexer na cidade tira a folha antiga da tela e do papel; pedir a mesma cidade traz de volta', async () => {
    openReport('#relatorio=2304400');
    await findSheet(FORTALEZA);
    typeCity('Fortal');
    expect(querySheet()).not.toBeInTheDocument();
    expect(paper()).toEqual([]);
    askReport('Fortaleza');
    expect(await findSheet(FORTALEZA)).toHaveFocus();
  });

  it('escolher uma sugestão ainda não mostra a folha dela, nem deixa a antiga', async () => {
    openReport('#relatorio=2304400');
    await findSheet(FORTALEZA);
    typeCity('são p');
    act(() => { screen.getByRole('option', { name: 'São Paulo (SP)' }).click(); });
    expect(cityField()).toHaveValue('São Paulo (SP)');
    expect(querySheet()).not.toBeInTheDocument();
    press('Ver relatório');
    expect(await findSheet(SAO_PAULO)).toHaveFocus();
    expect(paper()).toHaveLength(1);
    expect(paper()[0]).toHaveTextContent(SAO_PAULO);
  });

  it('voltar no navegador limpa o campo e a folha', async () => {
    openReport('#relatorio=2304400');
    await findSheet(FORTALEZA);
    act(() => {
      window.history.replaceState(null, '', `/${REPORT}`);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(cityField()).toHaveValue('');
    expect(querySheet()).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(document.title).toBe('Relatório do município · Luzômetro');
  });

  it('sem cidade, com nome desconhecido ou com código desconhecido: o aviso, no campo', async () => {
    openReport();
    await findCityField();
    press('Ver relatório');
    expect(screen.getByRole('alert')).toHaveTextContent('Digite o nome da cidade.');
    expect(cityField()).toHaveFocus();
    askReport('Lisboa');
    expect(cityField()).toHaveAccessibleDescription('Não achamos essa cidade nesta base. Escolha um nome da lista.');
    expect(window.location.hash).toBe(REPORT);
  });

  it('código desconhecido no endereço: o mesmo aviso, que some quando a pessoa escolhe outra', async () => {
    openReport('#relatorio=9999999');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não achamos essa cidade nesta base.');
    expect(querySheet()).not.toBeInTheDocument();
    askReport('Fortaleza');
    await findSheet(FORTALEZA);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('só a cidade vai para o endereço, e nada fica guardado no aparelho', async () => {
    localStorage.clear();
    openReport();
    await findCityField();
    askReport('Fortaleza');
    await findSheet(FORTALEZA);
    expect(localStorage).toHaveLength(0);
    expect(sessionStorage).toHaveLength(0);
  });
});

describe('quando não dá para montar a folha', () => {
  it('cidade sem ficha: diz o motivo', async () => {
    openReport();
    await findCityField();
    askReport('Campinas');
    await screen.findByText('Ainda não dá para montar o relatório de Campinas.');
    const region = await findSheet('Relatório de Campinas');
    expect(region).toHaveFocus();
    expect(region).toHaveAccessibleDescription(/Parte das interrupções registradas em Campinas não pôde ser ligada a um circuito/);
    expect(paper()).toEqual([]);
  });

  it('cidade com ficha e sem as horas: diz que faltam dados', async () => {
    openReport('#relatorio=2304400', fakeGateway({ getMunicipality: vi.fn(() => Promise.resolve({ ...fortaleza, hours: null })) }));
    expect(await screen.findByText(/Fortaleza não tem dados suficientes/)).toBeInTheDocument();
  });

  it('falha da API: avisa e tenta de novo', async () => {
    const getMunicipality = vi.fn().mockRejectedValueOnce(new DataUnavailableError('fora do ar')).mockResolvedValue(fortaleza);
    openReport('#relatorio=2304400', fakeGateway({ getMunicipality }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não conseguimos carregar os dados de Fortaleza.');
    press('Tentar de novo');
    await findSheet(FORTALEZA);
  });

  it('sem a comparação da cidade: a da distribuidora; com ela fora do ar, a folha sai do mesmo jeito', async () => {
    const listed = fakeGateway();
    const page = await listed.getDistributor('sp', 'cpfl_piratininga');
    const getDistributor = vi.fn(() => Promise.resolve(page));
    const { unmount } = openReport('#relatorio=3508504', fakeGateway({ getDistributor }));
    expect(await findSheet('Falta de luz em Caçapava (SP)')).toHaveTextContent(/Horas sem luz em toda a área da EDP SP/);
    expect(getDistributor).toHaveBeenCalledWith('sp', 'edp_sp', expect.anything());
    unmount();
    const off = vi.fn(() => Promise.reject(new DataUnavailableError('fora do ar')));
    openReport('#relatorio=3508504', fakeGateway({ getDistributor: off }));
    expect(await findSheet('Falta de luz em Caçapava (SP)')).not.toHaveTextContent(/em toda a área/);
  });

  it('com a comparação da cidade, a página da distribuidora nem é pedida', async () => {
    const { gateway } = openReport('#relatorio=2304400');
    await findSheet(FORTALEZA);
    expect(gateway.getDistributor).not.toHaveBeenCalled();
  });

  it('Brasília: a folha sai sem posição nem média do estado', async () => {
    openReport('#relatorio=5300108', dfGateway());
    const sheet = await findSheet('Falta de luz em Brasília (DF)');
    expect(sheet).toHaveTextContent(/uma cidade só/);
    expect(sheet).not.toHaveTextContent(/é a média|cidade com/);
  });
});

describe('o papel', () => {
  it('o botão chama a impressão, e o papel tem o mesmo texto da tela', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    openReport('#relatorio=3508504', fakeGateway({ getMunicipality: vi.fn(() => Promise.resolve(cacapava)) }));
    const sheet = await findSheet('Falta de luz em Caçapava (SP)');
    press('Imprimir ou salvar em PDF');
    expect(print).toHaveBeenCalledOnce();
    expect(paper()).toHaveLength(1);
    expect(sheet.textContent).toBe(`Imprimir ou salvar em PDF${paper()[0]?.textContent ?? ''}`);
  });

  it('sair da página leva a cópia do papel junto', async () => {
    openReport('#relatorio=2304400');
    await findSheet(FORTALEZA);
    act(() => {
      window.history.replaceState(null, '', '/#direitos');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(paper()).toEqual([]);
  });
});
