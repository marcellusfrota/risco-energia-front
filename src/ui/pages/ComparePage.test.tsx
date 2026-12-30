import { act, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataUnavailableError } from '../../application/errors.ts';
import {
  askCompare, COMPARE, compareGateway, findFields, findResult, firstField, FORTALEZA_SAO_PAULO, openCompare, press, queryResult, secondField, type,
} from '../../test/comparePage.tsx';
import { cacapavaSide, fortalezaSide } from '../../test/fixtures-compare.ts';

const CLOSE = 'As duas ficaram quase o mesmo tempo sem luz';
const SAO_PAULO_LESS = 'São Paulo ficou menos tempo sem luz que Caçapava';
const goTo = (hash: string) => {
  act(() => {
    window.history.replaceState(null, '', `/${hash}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
};

beforeEach(async () => {
  // Como em BusinessPage.test.tsx: o hashchange atrasado da limpeza comum sai do caminho antes.
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

describe('Comparar cidades: a escolha', () => {
  it('abre só com a escolha, em "Para empresas"', async () => {
    openCompare();
    expect(await findFields()).toHaveValue('');
    expect(firstField()).toHaveValue('');
    expect(screen.getByRole('heading', { level: 1, name: 'Comparar cidades' })).toBeInTheDocument();
    expect(document.title).toBe('Comparar cidades · Luzômetro');
    expect(within(screen.getByRole('main')).getByText('Para empresas')).toBeInTheDocument();
    expect(queryResult()).not.toBeInTheDocument();
  });

  it('"Comparar" leva ao endereço das duas, e o resultado recebe o foco', async () => {
    openCompare();
    await findFields();
    askCompare('fortaleza', 'sao paulo');
    expect(await findResult(CLOSE)).toHaveFocus();
    expect(window.location.hash).toBe(FORTALEZA_SAO_PAULO);
    expect(firstField()).toHaveValue('Fortaleza (CE)');
    expect(secondField()).toHaveValue('São Paulo (SP)');
    expect(document.title).toBe('Fortaleza (CE) e São Paulo (SP), lado a lado · Luzômetro');
  });

  it('aberto pelo endereço, os campos já trazem as cidades e o foco não se move', async () => {
    openCompare('#comparar=3550308,3508504');
    await findResult(SAO_PAULO_LESS);
    expect(firstField()).toHaveValue('São Paulo (SP)');
    expect(secondField()).toHaveValue('Caçapava (SP)');
    expect(document.body).toHaveFocus();
  });

  it('com uma cidade só no endereço, falta escolher a outra, sem aviso de erro', async () => {
    openCompare('#comparar=2304400');
    await findFields();
    expect(firstField()).toHaveValue('Fortaleza (CE)');
    expect(secondField()).toHaveValue('');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(queryResult()).not.toBeInTheDocument();
  });

  it.each([['a primeira', firstField], ['a segunda', secondField]])('mexer em %s tira o resultado; pedir de novo traz de volta', async (_, field) => {
    openCompare(FORTALEZA_SAO_PAULO);
    await findResult(CLOSE);
    type(field(), 'Fort');
    expect(queryResult()).not.toBeInTheDocument();
    askCompare('Fortaleza', 'São Paulo');
    expect(await findResult(CLOSE)).toHaveFocus();
  });

  it('trocar uma das cidades mostra só a comparação nova', async () => {
    openCompare(FORTALEZA_SAO_PAULO);
    await findResult(CLOSE);
    askCompare('Caçapava', 'São Paulo');
    expect(await findResult(SAO_PAULO_LESS)).toHaveFocus();
    expect(screen.queryByText(CLOSE)).not.toBeInTheDocument();
  });

  it('com as duas já carregadas, a tela vai ao topo antes de o resultado receber o foco, e não depois', async () => {
    const [toTop, focus] = [vi.spyOn(window, 'scrollTo'), vi.spyOn(HTMLElement.prototype, 'focus')];
    openCompare(FORTALEZA_SAO_PAULO);
    await findResult(CLOSE);
    goTo('#comparar=3550308,2304400');
    const result = await findResult(CLOSE);
    expect(result).toHaveFocus();
    const focused = focus.mock.invocationCallOrder[focus.mock.contexts.lastIndexOf(result)];
    expect(focused).toBeGreaterThan(Math.max(...toTop.mock.invocationCallOrder));
  });

  it('voltar no navegador limpa os campos e o resultado', async () => {
    openCompare(FORTALEZA_SAO_PAULO);
    await findResult(CLOSE);
    goTo(COMPARE);
    expect(firstField()).toHaveValue('');
    expect(secondField()).toHaveValue('');
    expect(queryResult()).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(document.title).toBe('Comparar cidades · Luzômetro');
  });
});

describe('avisos nos campos', () => {
  it('o aviso e o foco ficam no campo com problema', async () => {
    openCompare();
    await findFields();
    press('Comparar');
    expect(firstField()).toHaveFocus();
    expect(firstField()).toHaveAccessibleDescription('Digite o nome da cidade.');
    askCompare('Fortaleza', 'Lisboa');
    expect(secondField()).toHaveFocus();
    expect(secondField()).toHaveAccessibleDescription('Não achamos essa cidade nesta base. Escolha um nome da lista.');
    expect(firstField()).not.toHaveAccessibleDescription();
    askCompare('Fortaleza', 'Fortaleza (CE)');
    expect(secondField()).toHaveAccessibleDescription('Escolha duas cidades diferentes.');
    expect(window.location.hash).toBe(COMPARE);
    type(secondField(), 'São');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each([
    ['#comparar=9999999,3550308', 'Não achamos essa cidade nesta base. Escolha um nome da lista.'],
    ['#comparar=2304400,2304400', 'Escolha duas cidades diferentes.'],
  ])('endereço %s: o mesmo aviso, sem resultado', async (hash, message) => {
    openCompare(hash);
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(queryResult()).not.toBeInTheDocument();
  });
});

describe('quando não dá para comparar', () => {
  it('cidade sem ficha: diz o motivo e pede outra', async () => {
    openCompare('#comparar=2304400,3509502');
    await screen.findByText('Ainda não dá para comparar Campinas.');
    const region = await findResult('Fortaleza e Campinas, lado a lado');
    expect(region).toHaveAccessibleDescription(/não pôde ser ligada a um circuito.*Escolha outra cidade\./);
  });

  it('dados guardados de antes, de estados com meses diferentes: diz que ainda não dá', async () => {
    const old = { ...fortalezaSide.city, monthlyHours: null };
    openCompare('#comparar=2304400,3508504', compareGateway({
      getMunicipality: vi.fn((code: string) => Promise.resolve(code === old.code ? old : cacapavaSide.city)),
    }));
    expect(await screen.findByText('Os dados das duas cidades ainda não cobrem os mesmos meses.')).toBeInTheDocument();
  });

  it('falha da API: diz de qual cidade, e tenta de novo', async () => {
    const getMunicipality = vi.fn((code: string) => Promise.resolve(code === '2304400' ? fortalezaSide.city : cacapavaSide.city));
    getMunicipality.mockImplementationOnce(() => Promise.reject(new DataUnavailableError('fora do ar')));
    openCompare('#comparar=2304400,3508504', compareGateway({ getMunicipality }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/^Não conseguimos carregar os dados de (Fortaleza|Caçapava)\.$/);
    press('Tentar de novo');
    await findResult('Fortaleza ficou menos tempo sem luz que Caçapava');
  });

  it('sem a lista de cidades: avisa e tenta de novo; sem internet, diz que volta sozinha', async () => {
    const listStates = () => Promise.reject(new DataUnavailableError('fora do ar'));
    const { unmount } = openCompare(COMPARE, compareGateway({ listStates }));
    expect(await screen.findByText('A lista de cidades não está disponível agora.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
    unmount();
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    openCompare(COMPARE, compareGateway({ listStates }));
    expect(await screen.findByText('Sem internet, a comparação não abre. Ela volta sozinha com a internet.')).toBeInTheDocument();
  });
});
