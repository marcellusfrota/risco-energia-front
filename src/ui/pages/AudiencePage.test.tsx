import { screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../app/App.tsx';
import { DataUnavailableError } from '../../application/errors.ts';
import { AUDIENCES, CITY_HALLS, COMPANIES } from '../../domain/rules/audience/audiences.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { renderWithProviders } from '../../test/render.tsx';

function open(hash: string) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, fakeGateway({ listStates: () => Promise.reject(new DataUnavailableError('x')) }));
}

beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  delete document.documentElement.dataset.pagina;
  window.history.replaceState(null, '', '/');
});

describe.each(AUDIENCES.map((audience) => [audience.name, audience] as const))('página %s', (_, audience) => {
  it('abre sem a API, com o texto, as ferramentas que vêm aí e os links do que já existe', () => {
    open(audience.hash);
    expect(screen.getByRole('heading', { level: 1, name: audience.title })).toBeInTheDocument();
    expect(document.title).toBe(`${audience.documentTitle} · Luzômetro`);
    const main = within(screen.getByRole('main'));
    for (const paragraph of audience.lead) expect(main.getByText(paragraph)).toBeInTheDocument();
    const list = main.queryByRole('list', { name: 'O que vem por aí' });
    expect(list !== null).toBe(audience.upcoming.length > 0);
    const upcoming = list ? within(list).getAllByRole('listitem') : [];
    expect(upcoming.map((li) => within(li).getByRole('heading', { level: 3 }).textContent)).toEqual(audience.upcoming.map((t) => t.title));
    for (const li of upcoming) {
      expect(li).toHaveTextContent('Em breve');
      expect(within(li).queryByRole('link')).not.toBeInTheDocument();
    }
    const expected = [...audience.ready.map((tool) => tool.link), ...audience.sections.flatMap((section) => section.links ?? [])].map((link) => link.href);
    expect(main.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(expected);
  });

  it('na página estática, o endereço sem # abre a página', () => {
    document.documentElement.dataset.pagina = audience.hash.slice(1);
    open('');
    expect(screen.getByRole('heading', { level: 1, name: audience.title })).toBeInTheDocument();
  });
});

it('para empresas, a ferramenta pronta fica num cartão com o texto e o botão dentro, sem "Em breve"', () => {
  open(COMPANIES.hash);
  const card = screen.getByRole('region', { name: 'Quanto de gerador ou bateria basta?' });
  expect(card).toHaveTextContent('Veja quantas horas de reserva bastam na maioria das quedas e quanto você vende no tempo sem luz.');
  expect(within(card).getByRole('link', { name: 'Prepare seu negócio' })).toHaveAttribute('href', '#prepare-seu-negocio');
  expect(card).not.toHaveTextContent('Em breve');
});

it('para empresas, comparar cidades tem o cartão dela, e "O que vem por aí" some', () => {
  open(COMPANIES.hash);
  const card = screen.getByRole('region', { name: 'Em qual cidade falta menos luz?' });
  expect(within(card).getByRole('link', { name: 'Comparar cidades' })).toHaveAttribute('href', '#comparar-cidades');
  expect(screen.queryByText('O que vem por aí')).not.toBeInTheDocument();
});

it('para prefeituras, o relatório fica no mesmo tipo de cartão', () => {
  open(CITY_HALLS.hash);
  const card = screen.getByRole('region', { name: 'O que levar para a reunião com a distribuidora?' });
  expect(within(card).getByRole('link', { name: 'Relatório do município' })).toHaveAttribute('href', '#relatorio-do-municipio');
  expect(card).not.toHaveTextContent('Em breve');
});
