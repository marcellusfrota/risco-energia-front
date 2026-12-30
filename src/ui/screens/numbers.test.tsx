import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fortaleza, meta, seasonOutlook, state } from '../../test/fixtures.ts';
import { cacapava, spState } from '../../test/fixtures-sp.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { sequenceData, spSequenceData } from '../../test/sequence.ts';
import { ChanceScreen } from './ChanceScreen.tsx';
import { HoursScreen } from './HoursScreen.tsx';
import { PositionScreen } from './PositionScreen.tsx';
import { SeasonScreen } from './SeasonScreen.tsx';

const heading = () => screen.getByRole('heading', { level: 2 });

describe('horas', () => {
  it('município: número e comparação com a cidade típica', () => {
    renderWithProviders(<HoursScreen data={sequenceData()} />);
    expect(heading()).toHaveTextContent('Em 12 meses, cada consumidor ficou em média');
    expect(screen.getByText('20,0')).toBeInTheDocument();
    expect(screen.getByText(/São/).textContent).toBe('sem energia. São 7,7 horas a mais que a cidade típica do Ceará (12,3 h).');
    expect(screen.getByText(/interrupções por consumidor/)).toHaveTextContent('Em média, 8,4 interrupções por consumidor no período.');
    expect(screen.getByText(`De ${meta.sheet.label}.`)).toBeInTheDocument();
    expect(screen.getByText('Distribuidora: Enel CE')).toBeInTheDocument();
  });

  it('estado: fala da mediana', () => {
    renderWithProviders(<HoursScreen data={sequenceData(state)} />);
    expect(heading()).toHaveTextContent('cada consumidor do Ceará ficou em média');
    expect(screen.getByText(/Metade das cidades/)).toHaveTextContent('Metade das cidades ficou abaixo de 12,3 horas, e metade acima.');
  });

  it('estado de São Paulo: meses e período da API, distribuidoras do estado', () => {
    renderWithProviders(<HoursScreen data={spSequenceData(spState)} />);
    expect(heading()).toHaveTextContent('Em 9 meses, cada consumidor do estado de São Paulo ficou em média');
    expect(screen.getByText('De janeiro a outubro de 2026, sem setembro de 2026.')).toBeInTheDocument();
    expect(screen.getByText('Distribuidoras: Enel SP, CPFL Paulista, EDP SP e Neoenergia Elektro')).toBeInTheDocument();
  });

  it('cidade de São Paulo: a distribuidora dela e a cidade típica do estado', () => {
    renderWithProviders(<HoursScreen data={spSequenceData()} />);
    expect(heading()).toHaveTextContent('Em 9 meses, cada consumidor ficou em média');
    expect(screen.getByText('Distribuidora: Enel SP')).toBeInTheDocument();
    expect(screen.getByText(/cidade típica/).textContent).toBe(
      'sem energia. São 1,7 horas a menos que a cidade típica do estado de São Paulo (7,9 h).',
    );
  });
});

describe('link das distribuidoras', () => {
  it('o estado ganha o link das distribuidoras', () => {
    const { unmount } = renderWithProviders(<HoursScreen data={sequenceData(state)} />);
    expect(screen.getByRole('link', { name: 'Página da distribuidora Enel CE' })).toHaveAttribute('href', '#d=enel-ce');
    unmount();
    renderWithProviders(<HoursScreen data={spSequenceData(spState)} />);
    expect(screen.getByRole('link', { name: 'As 4 distribuidoras do estado de São Paulo' })).toHaveAttribute('href', '#distribuidoras=sp');
  });

  it('a cidade não ganha o link', () => {
    renderWithProviders(<HoursScreen data={sequenceData()} />);
    expect(screen.queryByRole('link', { name: /distribuidora/ })).not.toBeInTheDocument();
  });

  it('a cidade ganha o caminho de quem está sem luz; o estado, não', () => {
    const { unmount } = renderWithProviders(<HoursScreen data={sequenceData()} />);
    // Qual distribuidora, quem diz é a página da cidade (OutageEntry.test.tsx).
    expect(screen.getByRole('link', { name: 'Estou sem luz' })).toHaveAttribute('href', '#sem-luz');
    unmount();
    renderWithProviders(<HoursScreen data={sequenceData(state)} />);
    expect(screen.queryByRole('link', { name: 'Estou sem luz' })).not.toBeInTheDocument();
  });
});

describe('posição', () => {
  it('município: posição e régua com o rótulo da cidade', () => {
    renderWithProviders(<PositionScreen data={sequenceData()} />);
    expect(heading()).toHaveTextContent('Fortaleza é a 1ª cidade com mais horas sem energia');
    expect(screen.getByRole('img', { name: /Fortaleza: 20,0 horas por consumidor\. As 3 cidades vão de 4,5 a 20,0/ })).toBeInTheDocument();
  });

  it('estado: faixa e listas de menos e mais horas', () => {
    renderWithProviders(<PositionScreen data={sequenceData(state)} />);
    expect(heading()).toHaveTextContent('De 4,5 a 20,0 horas');
    const fewest = screen.getByRole('heading', { name: 'Menos horas' }).parentElement;
    expect(within(fewest ?? document.body).getByRole('link', { name: 'Abaiara' })).toHaveAttribute('href', '#m=2300101');
  });

  it('cidade de São Paulo: posição no estado, entre as cidades com ficha própria', () => {
    renderWithProviders(<PositionScreen data={spSequenceData()} />);
    expect(screen.getByText('Posição no estado de São Paulo')).toBeInTheDocument();
    expect(
      screen.getByText('Entre as 2 cidades do estado de São Paulo com ficha própria. A régua mostra onde São Paulo fica.'),
    ).toBeInTheDocument();
  });
});

describe('chance', () => {
  it('município mostra a comparação com o Ceará', () => {
    renderWithProviders(<ChanceScreen kind="semana" data={sequenceData()} />);
    expect(heading()).toHaveTextContent('Na próxima semana, de 7 a 13 de dezembro de 2026');
    expect(screen.getByText('40%')).toBeInTheDocument();
    expect(screen.getByText(/No Ceará:/)).toHaveTextContent('No Ceará: 30%');
  });

  it('município: a frase é a do circuito de um consumidor típico, com o aviso da cidade toda', () => {
    renderWithProviders(<ChanceScreen kind="semana" data={sequenceData()} />);
    expect(screen.getByText(/^de chance de faltar luz/)).toHaveTextContent(
      'de chance de faltar luz para 100 ou mais consumidores em pelo menos um dia, no circuito de um consumidor típico de Fortaleza.',
    );
    expect(screen.getByText(/^Na cidade toda/)).toBeInTheDocument();
  });

  it('cidade de um circuito só e estado não levam o aviso da cidade toda', () => {
    const { unmount } = renderWithProviders(<ChanceScreen kind="semana" data={sequenceData({ ...fortaleza, circuitCount: 1 })} />);
    expect(screen.queryByText(/^Na cidade toda/)).toBeNull();
    unmount();
    renderWithProviders(<ChanceScreen kind="semana" data={sequenceData(state)} />);
    expect(screen.getByText(/^de chance de faltar luz/)).toHaveTextContent('no circuito de um consumidor típico do Ceará.');
    expect(screen.queryByText(/^Na cidade toda/)).toBeNull();
  });

  it('chance que arredondaria para 100% aparece como "mais de 99%", também na comparação', () => {
    const near = { ...fortaleza, chances: { week: 0.4, month: 0.998 } };
    const nearState = { ...state, chances: { week: 0.3, month: 0.997 } };
    renderWithProviders(<ChanceScreen kind="mes" data={sequenceData(near, { state: nearState })} />);
    expect(screen.getByText('mais de').parentElement).toHaveTextContent(/^mais de 99%$/);
    expect(screen.getByText(/No Ceará:/)).toHaveTextContent('No Ceará: mais de 99%');
    expect(screen.queryByText(/100%/)).toBeNull();
  });

  it('estado não se compara consigo mesmo', () => {
    renderWithProviders(<ChanceScreen kind="mes" data={sequenceData(state)} />);
    expect(heading()).toHaveTextContent('No próximo mês, janeiro de 2027');
    expect(screen.queryByText(/No Ceará:/)).toBeNull();
  });

  it('cidade de São Paulo compara com o estado de São Paulo', () => {
    renderWithProviders(<ChanceScreen kind="semana" data={spSequenceData()} />);
    expect(screen.getByText(/No estado de São Paulo:/)).toHaveTextContent('No estado de São Paulo: 43%');
  });

  it('município com nota da distribuidora no horizonte: a nota e a cautela', () => {
    renderWithProviders(<ChanceScreen kind="mes" data={spSequenceData(cacapava)} />);
    expect(screen.getByText(/^No teste final/)).toHaveTextContent(
      'No teste final, nos circuitos da EDP SP, a chance do mês se afastou do que aconteceu mais do que o limite ' +
        'que usamos (0,056, para um limite de 0,05). Leia este número com mais cautela.',
    );
  });

  it('sem nota no horizonte (Enel SP) e na página do estado, nada de nota', () => {
    const { unmount } = renderWithProviders(<ChanceScreen kind="mes" data={spSequenceData()} />);
    expect(screen.queryByText(/^No teste final/)).toBeNull();
    unmount();
    renderWithProviders(<ChanceScreen kind="mes" data={spSequenceData(spState)} />);
    expect(screen.queryByText(/^No teste final/)).toBeNull();
  });
});

describe('quadra chuvosa', () => {
  it('com clima: cenários, mecanismos, tabela e cautelas', () => {
    renderWithProviders(<SeasonScreen data={sequenceData()} outlook={seasonOutlook} />);
    expect(heading()).toHaveTextContent(
      'De fevereiro a maio de 2027, sob El Niño, cada consumidor de Fortaleza pode ficar de 3,3 a 7,5 horas sem energia (5,1 h no cenário típico)',
    );
    expect(screen.queryByText('5,1')).toBeNull();
    expect(screen.getByText(/^Na média das quadras de/)).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Variação das horas em cada cenário de El Niño' });
    expect(table).toHaveTextContent('Mais seco');
    // No celular estreito a tabela rola dentro da própria área, sem alargar a página.
    const area = screen.getByRole('region', { name: 'Variação das horas em cada cenário de El Niño' });
    expect(area).toContainElement(table);
    expect(area).toHaveClass('overflow-x-auto', 'contain-inline-size');
    expect(area).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('img', { name: 'El Niño típico: 5,1 horas, provavelmente de 4,0 a 6,4' })).toBeInTheDocument();
    expect(screen.getByText(/Cenários, não previsão/)).toHaveTextContent('leia com mais cautela.');
  });

  it('sem clima: só a média histórica', () => {
    renderWithProviders(<SeasonScreen data={sequenceData()} outlook={{ ...seasonOutlook, useClimate: false }} />);
    expect(heading()).toHaveTextContent(
      /^De fevereiro a maio, cada consumidor de Fortaleza costuma ficar de 4,8 a 13,3 horas sem energia \(\d+,\d h em média\)$/,
    );
    expect(screen.getByText(/^A média vem das quadras de/)).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('sem entrada para o lugar', () => {
    renderWithProviders(<SeasonScreen data={sequenceData({ ...fortaleza, season: null })} outlook={seasonOutlook} />);
    expect(heading()).toHaveTextContent('Ainda não há perspectiva da quadra chuvosa para Fortaleza');
  });
});
