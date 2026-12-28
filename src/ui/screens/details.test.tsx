import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { fortaleza, meta, municipalities, state } from '../../test/fixtures.ts';
import { spCities, spMeta, spMunicipalities, spState } from '../../test/fixtures-sp.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { sequenceData, spSequenceData } from '../../test/sequence.ts';
import { CausesScreen } from './CausesScreen.tsx';
import { CircuitsScreen } from './CircuitsScreen.tsx';
import { CitiesScreen } from './CitiesScreen.tsx';
import { MonthsScreen } from './MonthsScreen.tsx';

const heading = () => screen.getByRole('heading', { level: 2 });
const firstColumn = () =>
  screen.getAllByRole('rowheader').map((cell) => cell.textContent);

describe('meses', () => {
  it('título pelo mês de pico e gráfico com tabela', () => {
    renderWithProviders(<MonthsScreen data={sequenceData(state)} />);
    expect(heading()).toHaveTextContent('Abril é o mês em que a energia mais falta no Ceará');
    expect(screen.getByText(/Na quadra chuvosa/)).toHaveTextContent('ficam 52% das horas sem energia do ano.');
    expect(screen.getByRole('img', { name: 'abril: 20% das horas' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Abril' })).toBeInTheDocument();
  });

  it('sem pico, só o aviso', () => {
    const place = { ...fortaleza, highlights: { ...fortaleza.highlights, peakMonth: null } };
    renderWithProviders(<MonthsScreen data={sequenceData(place)} />);
    expect(heading()).toHaveTextContent('Ainda não há registros suficientes para mostrar os meses');
  });

  it('São Paulo: título com o estado e sem a frase da quadra chuvosa', () => {
    renderWithProviders(<MonthsScreen data={spSequenceData(spState)} />);
    expect(heading()).toHaveTextContent('Outubro é o mês em que a energia mais falta no estado de São Paulo');
    expect(screen.queryByText(/quadra chuvosa/)).toBeNull();
  });
});

describe('causas', () => {
  it('causa principal no título e lista com Outras no fim', () => {
    renderWithProviders(<CausesScreen data={sequenceData()} />);
    expect(heading()).toHaveTextContent('A maior parte das horas sem energia veio da natureza');
    const items = screen.getAllByRole('listitem').map((li) => li.textContent);
    expect(items[0]).toContain('Natureza60%');
    expect(items.at(-1)).toContain('Outras causas');
  });

  it('sem causa principal, só o aviso', () => {
    const place = { ...fortaleza, highlights: { ...fortaleza.highlights, mainCause: null } };
    renderWithProviders(<CausesScreen data={sequenceData(place)} />);
    expect(heading()).toHaveTextContent('Ainda não há registros suficientes para mostrar as causas');
  });

  it('com várias distribuidoras, a nota fala no plural', () => {
    renderWithProviders(<CausesScreen data={spSequenceData(spState)} />);
    expect(screen.getByText(/^Grupos de causa/)).toHaveTextContent('Grupos de causa que as distribuidoras informam à ANEEL');
  });
});

describe('circuitos', () => {
  it('mostra os 10 com mais horas e um botão para ver todos', async () => {
    const user = userEvent.setup();
    const circuits = Array.from({ length: 12 }, (_, i) => ({
      code: `C${String(i + 1).padStart(2, '0')}`,
      hidden: false,
      customers: 100,
      hours: i + 1,
      interruptions: 1,
      relevantDays: 1,
      chances: { week: 0.1, month: 0.2 },
    }));
    renderWithProviders(<CircuitsScreen place={{ ...fortaleza, circuits, circuitCount: 12 }} minCustomers={50} />);
    expect(heading()).toHaveTextContent('12 circuitos atendem Fortaleza');
    expect(firstColumn()).toHaveLength(10);
    expect(firstColumn()[0]).toBe('C12');
    await user.click(screen.getByRole('button', { name: 'Mostrar todos os circuitos' }));
    expect(firstColumn()).toHaveLength(12);
    expect(screen.getByRole('rowheader', { name: 'C02' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Mostrar todos os circuitos' })).toBeNull();
  });

  it('com 10 circuitos ou menos, sem botão', () => {
    renderWithProviders(<CircuitsScreen place={fortaleza} minCustomers={50} />);
    expect(firstColumn()).toHaveLength(fortaleza.circuits.length);
    expect(screen.queryByRole('button', { name: 'Mostrar todos os circuitos' })).toBeNull();
  });

  it('começa por horas decrescentes; o oculto fica no fim, sem números, com a nota', () => {
    renderWithProviders(<CircuitsScreen place={fortaleza} minCustomers={50} />);
    expect(heading()).toHaveTextContent('3 circuitos atendem Fortaleza');
    expect(firstColumn()).toEqual(['ABC01', 'ABC02', 'ABC03']);
    const hiddenRow = screen.getByRole('rowheader', { name: 'ABC03' }).closest('tr');
    expect(within(hiddenRow ?? document.body).getAllByText('—')).toHaveLength(4);
    expect(screen.getByText(/1 circuito tem menos de 50 consumidores e aparece sem números/)).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Horas por consumidor/ })).toHaveAttribute('aria-sort', 'descending');
  });

  it('o cabeçalho ordena, alterna a direção e avisa o leitor de tela', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CircuitsScreen place={fortaleza} minCustomers={50} />);
    const hours = screen.getByRole('button', { name: /Horas por consumidor/ });
    await user.click(hours);
    expect(firstColumn()).toEqual(['ABC02', 'ABC01', 'ABC03']);
    expect(screen.getByRole('status')).toHaveTextContent('Ordenado por Horas por consumidor, crescente, 3 linhas');
    await user.click(screen.getByRole('button', { name: /Circuito/ }));
    expect(screen.getByRole('columnheader', { name: /Circuito/ })).toHaveAttribute('aria-sort', 'ascending');
  });

  it('chance que arredondaria para 100% aparece como "mais de 99%"', () => {
    const circuits = fortaleza.circuits.map((c) => (c.code === 'ABC01' ? { ...c, chances: { week: 0.5, month: 0.999 } } : c));
    renderWithProviders(<CircuitsScreen place={{ ...fortaleza, circuits }} minCustomers={50} />);
    expect(screen.getByRole('row', { name: /ABC01/ })).toHaveTextContent('mais de 99%');
  });

  it('a tabela rolável recebe foco pelo teclado', () => {
    renderWithProviders(<CircuitsScreen place={fortaleza} minCustomers={50} />);
    expect(screen.getByRole('region', { name: 'Circuitos que atendem Fortaleza' })).toHaveAttribute('tabindex', '0');
  });
});

describe('tabela das cidades (estado)', () => {
  it('links para cada cidade, por horas decrescentes', () => {
    renderWithProviders(<CitiesScreen state={meta.state} municipalities={municipalities} withoutSheet={[]} />);
    expect(heading()).toHaveTextContent('As 3 cidades com ficha própria no Ceará');
    expect(firstColumn()).toEqual(['Fortaleza', 'Itapajé', 'Abaiara']);
    expect(screen.getByRole('link', { name: 'Itapajé' })).toHaveAttribute('href', '#m=2306306');
    expect(screen.queryByRole('button', { name: 'Mostrar todas as cidades' })).toBeNull();
  });

  it('chance que arredondaria para 100% aparece como "mais de 99%"', () => {
    const near = municipalities.map((m) => (m.name === 'Itapajé' ? { ...m, chances: { week: m.chances.week, month: 0.996 } } : m));
    renderWithProviders(<CitiesScreen state={meta.state} municipalities={near} withoutSheet={[]} />);
    expect(screen.getByRole('row', { name: /Itapajé/ })).toHaveTextContent('mais de 99%');
  });

  it('mostra 10 cidades e um botão para ver todas; a ordenação vale para todas', async () => {
    const user = userEvent.setup();
    const many = Array.from({ length: 12 }, (_, i) => ({
      code: `23000${String(i).padStart(2, '0')}`,
      name: `Cidade ${String.fromCharCode(76 - i)}`,
      customers: 100,
      hours: i + 1,
      position: 12 - i,
      chances: { week: 0.1, month: 0.2 },
      distributors: ['enel_ce'],
    }));
    renderWithProviders(<CitiesScreen state={meta.state} municipalities={many} withoutSheet={[]} />);
    expect(firstColumn()).toHaveLength(10);
    expect(firstColumn()[0]).toBe('Cidade A');
    await user.click(screen.getByRole('button', { name: /^Cidade/ }));
    expect(firstColumn()).toHaveLength(10);
    expect(firstColumn()[0]).toBe('Cidade A');
    expect(firstColumn()[9]).toBe('Cidade J');
    await user.click(screen.getByRole('button', { name: 'Mostrar todas as cidades' }));
    expect(firstColumn()).toHaveLength(12);
    expect(screen.queryByRole('button', { name: 'Mostrar todas as cidades' })).toBeNull();
    expect(screen.getByRole('rowheader', { name: 'Cidade K' })).toHaveFocus();
  });

  it('cidades sem ficha numa segunda tabela, com o motivo e o link', () => {
    renderWithProviders(<CitiesScreen state={spMeta.state} municipalities={spMunicipalities} withoutSheet={spCities.withoutSheet} />);
    expect(heading()).toHaveTextContent('As 2 cidades com ficha própria no estado de São Paulo');
    const table = screen.getByRole('region', { name: 'As 2 cidades sem ficha própria' });
    expect(within(table).getByRole('link', { name: 'Campinas' })).toHaveAttribute('href', '#m=3509502');
    expect(within(table).getByRole('row', { name: /Holambra/ })).toHaveTextContent('sem registros no ano');
    expect(screen.getByText('Outras 2 cidades não têm ficha própria; a segunda tabela diz por quê.')).toBeInTheDocument();
  });
});
