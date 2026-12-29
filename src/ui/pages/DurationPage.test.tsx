import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../app/App.tsx';
import { DataUnavailableError } from '../../application/errors.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { brasilia, dfGateway } from '../../test/fixtures-df.ts';
import { aratuba, fortaleza, state } from '../../test/fixtures.ts';
import { renderWithProviders } from '../../test/render.tsx';

const TITLE = 'Quanto tempo a luz demora para voltar?';
const CITY = 'Escolha a cidade';
const UNKNOWN = 'Não achamos essa cidade nesta base. Escolha um nome da lista.';
const resultTitle = (name: string) => `Quando falta luz em ${name}, quanto tempo demora?`;

function open(hash: string, gateway = fakeGateway()) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, gateway);
}

const findTitle = (name: string) => screen.findByRole('heading', { level: 1, name });
/** Parágrafo pelo texto inteiro, mesmo com trechos em negrito. */
const paragraph = (text: string) => screen.queryByText((_, element) => element?.tagName === 'P' && element.textContent === text);

// Como em DistributorPage.test.tsx: o hashchange atrasado da limpeza comum sai do caminho antes.
beforeEach(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 0); });
});

afterEach(() => {
  delete document.documentElement.dataset.pagina;
  window.history.replaceState(null, '', '/');
});

describe('Quanto tempo a luz demora: escolha da cidade', () => {
  it('explica a página, traz a busca e avisa quem está sem luz', async () => {
    open('#quanto-tempo-sem-luz');
    expect(screen.getByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument();
    expect(document.title).toBe(`${TITLE} · Luzômetro`);
    expect(await screen.findByRole('combobox', { name: CITY })).toBeInTheDocument();
    const notice = within(screen.getByRole('complementary', { name: 'Está sem luz agora?' }));
    expect(notice.getByRole('link', { name: 'Veja como avisar a distribuidora' })).toHaveAttribute('href', '#sem-luz');
    expect(document.querySelector('[rel~="sponsored"]')).toBeNull();
  });

  it('escolher a cidade abre o resultado, com o foco no título', async () => {
    const user = userEvent.setup();
    open('#quanto-tempo-sem-luz');
    await user.type(await screen.findByRole('combobox', { name: CITY }), 'fortaleza');
    await user.click(screen.getByRole('button', { name: 'Ver' }));
    const title = await findTitle(resultTitle('Fortaleza'));
    expect(window.location.hash).toBe('#cidade=2304400');
    // Fora do rodapé, que leva a esta página em todo lugar.
    const others = screen.getAllByRole('link').filter((link) => link.closest('footer') === null && link.getAttribute('href') === '#quanto-tempo-sem-luz');
    expect(others.map((link) => link.textContent)).toEqual(['Fortaleza: trocar cidade']);
    expect(within(screen.getByRole('main')).getByRole('link', { name: 'Quer ter luz quando ela falta? Calcule painéis e baterias' }))
      .toHaveAttribute('href', '#calculadora-solar');
    await waitFor(() => { expect(title).toHaveFocus(); });
  });

  it('na página estática, o endereço sem # abre a escolha', () => {
    document.documentElement.dataset.pagina = 'quanto-tempo-sem-luz';
    open('');
    expect(screen.getByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument();
  });

  it('API fora do ar: aviso e botão de tentar de novo', async () => {
    open('#quanto-tempo-sem-luz', fakeGateway({ listStates: () => Promise.reject(new DataUnavailableError('x')) }));
    expect(await screen.findByText('A busca por cidade não está disponível agora.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it.each(['#cidade=9999999', '#cidade=2399999', '#cidade=ce', '#cidade=abc'])('%s: diz que não achou e deixa buscar', async (hash) => {
    open(hash);
    expect(await screen.findByText(UNKNOWN)).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: TITLE })).toBeInTheDocument();
    await waitFor(() => { expect(screen.getByRole('combobox', { name: CITY })).toHaveFocus(); });
  });
});

describe('Quanto tempo a luz demora: resultado', () => {
  it('a frase, as faixas, o tempo que cobre 9 de cada 10, o estado e o período', async () => {
    open('#cidade=2304400');
    await findTitle(resultTitle('Fortaleza'));
    expect(document.title).toBe('Quanto tempo a luz demora para voltar em Fortaleza (CE) · Luzômetro');
    expect(paragraph('De cada 10 vezes que um consumidor ficou sem luz, em pelo menos 9 ela voltou em até 4 horas.')).toBeInTheDocument();
    const bands = within(screen.getByRole('figure', { name: 'Em quanto tempo a luz voltou' })).getAllByRole('listitem');
    expect(bands.map((b) => b.textContent)).toEqual([
      'Até 1 hora68%', 'De 1 a 4 horas23%', 'De 4 a 8 horas6%', 'Mais de 8 horas3%',
    ]);
    expect(paragraph('Tempo que cobre 9 de cada 10 quedas: 4 horas.')).toBeInTheDocument();
    expect(screen.getByText('No Ceará, em pelo menos 8 de cada 10 vezes a luz voltou em até 4 horas.')).toBeInTheDocument();
    expect(
      screen.getByText('De outubro de 2025 a setembro de 2026. Só interrupções não programadas, de 3 minutos ou mais.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/dia ruim/)).not.toBeInTheDocument();
  });

  it('avisa que não é uma previsão, com o caminho para a distribuidora da cidade, a ficha e a troca de cidade', async () => {
    open('#cidade=2304400');
    await findTitle(resultTitle('Fortaleza'));
    const notice = within(screen.getByRole('complementary', { name: 'Está sem luz agora?' }));
    expect(notice.getByText('Esta página conta o passado e não diz quando a sua luz volta.')).toBeInTheDocument();
    expect(notice.getByRole('link', { name: 'Veja como avisar a Enel CE' })).toHaveAttribute('href', '#sem-luz=enel-ce');
    expect(screen.getByRole('link', { name: 'Ver a ficha de Fortaleza' })).toHaveAttribute('href', '#m=2304400');
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Fortaleza: trocar cidade' })).toHaveAttribute('href', '#quanto-tempo-sem-luz');
  });

  it('São Paulo, a cidade, não se confunde com o estado; o período diz o mês que ficou de fora', async () => {
    open('#cidade=3550308');
    await findTitle(resultTitle('São Paulo'));
    expect(screen.getByText(/^No estado de São Paulo, em pelo menos 8/)).toBeInTheDocument();
    expect(screen.getByText(/^De janeiro a outubro de 2026, sem setembro de 2026\./)).toBeInTheDocument();
  });

  it('um dia que pesou demais ganha o aviso', async () => {
    const duration = { records: 150, bandShares: [0.2, 0.3, 0.1, 0.4], coversNinetyPercentMinutes: 900, worstDayShare: 0.41 };
    open('#cidade=2304400', fakeGateway({ getMunicipality: () => Promise.resolve({ ...fortaleza, duration }) }));
    expect(await screen.findByText('Um único dia ruim pesou muito neste resultado.')).toBeInTheDocument();
    expect(paragraph('Tempo que cobre 9 de cada 10 quedas: mais de 12 horas.')).toBeInTheDocument();
  });

  it('cidade com poucas quedas: diz por quê e mostra o número do estado', async () => {
    open('#cidade=2304400', fakeGateway({ getMunicipality: () => Promise.resolve({ ...fortaleza, duration: null }) }));
    expect(await screen.findByText(/^Fortaleza teve poucas quedas registradas no período\./)).toBeInTheDocument();
    expect(screen.queryByRole('figure')).not.toBeInTheDocument();
    expect(screen.getByText(/^No Ceará, em pelo menos 8/)).toBeInTheDocument();
  });

  it('dados sem o tempo de volta: diz que ainda não está disponível, e não que houve poucas quedas', async () => {
    open('#cidade=2304400', fakeGateway({
      getMunicipality: () => Promise.resolve({ ...fortaleza, duration: null }),
      getState: () => Promise.resolve({ ...state, duration: null }),
    }));
    expect(await screen.findByText('Este número ainda não está disponível.')).toBeInTheDocument();
    expect(screen.queryByText(/poucas quedas/)).not.toBeInTheDocument();
    expect(screen.queryByText(/^De outubro/)).not.toBeInTheDocument();
  });

  it('cidade sem ficha: o motivo e o número do estado', async () => {
    open(`#cidade=${aratuba.code}`);
    await findTitle(resultTitle('Aratuba'));
    expect(screen.getByText(/A energia de Aratuba chega por circuitos que atendem principalmente cidades vizinhas/)).toBeInTheDocument();
    expect(await screen.findByText(/^No Ceará, em pelo menos 8/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver a ficha do Ceará' })).toHaveAttribute('href', '#m=ce');
  });

  it('Brasília vale para todo o Distrito Federal, sem a linha do estado', async () => {
    const duration = fortaleza.duration;
    open('#cidade=5300108', dfGateway({ getMunicipality: () => Promise.resolve({ ...brasilia, duration }) }));
    await findTitle(resultTitle('Brasília'));
    expect(screen.getByText(/Os dados tratam o Distrito Federal como uma cidade só/)).toBeInTheDocument();
    expect(screen.queryByText(/^No Distrito Federal, em/)).not.toBeInTheDocument();
  });

  it('não espera os produtos da vitrine', async () => {
    open('#cidade=2304400', fakeGateway({ getShowcase: vi.fn(() => new Promise<never>(() => undefined)) }));
    expect(await findTitle(resultTitle('Fortaleza'))).toBeInTheDocument();
  });

  it('API fora do ar: a tela de erro do site', async () => {
    open('#cidade=2304400', fakeGateway({ listStates: () => Promise.reject(new DataUnavailableError('x')) }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não conseguimos carregar os dados agora.');
  });
});

describe('Quanto tempo a luz demora: como se chega', () => {
  it('pela tela inicial', async () => {
    open('');
    expect(await screen.findByRole('link', { name: 'Quanto tempo sem luz?' })).toHaveAttribute('href', '#quanto-tempo-sem-luz');
  });

  it('pela tela de horas da cidade, já com ela escolhida', async () => {
    open('#m=2304400');
    expect(await screen.findByRole('link', { name: 'Quanto tempo a luz demora para voltar em Fortaleza?' })).toHaveAttribute('href', '#cidade=2304400');
  });

  it('pelas páginas de falta de luz', () => {
    open('#sem-luz=enel-ce');
    expect(screen.getByRole('link', { name: 'Quanto tempo a luz costuma demorar para voltar?' })).toHaveAttribute('href', '#quanto-tempo-sem-luz');
  });
});
