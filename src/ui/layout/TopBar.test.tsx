import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { changeCity, changeState } from './barPlace.ts';
import { MenuStateProvider } from './MenuState.tsx';
import { TopBar } from './TopBar.tsx';

/** Janela larga: o menu aparece aberto na barra. O padrão dos testes é a estreita, com o botão. */
function wideWindow() {
  const original = window.matchMedia;
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => Object.assign(original(query), { matches: true }));
}

/** Janela que muda de largura durante o teste, como um tablet girado. */
function rotatingWindow() {
  const original = window.matchMedia;
  const listeners = new Set<() => void>();
  let wide = false;
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => Object.assign(original(query), {
    matches: wide,
    addEventListener: (_: string, listener: () => void) => { listeners.add(listener); },
    removeEventListener: (_: string, listener: () => void) => { listeners.delete(listener); },
  }));
  return (next: boolean) => {
    act(() => {
      wide = next;
      for (const listener of [...listeners]) listener();
    });
  };
}

afterEach(() => { vi.restoreAllMocks(); });

/** A barra como o App a usa: o menu aberto vale até a próxima navegação. */
const bar = (navigationId = 1) => (
  <MenuStateProvider navigationId={navigationId}>
    <TopBar />
  </MenuStateProvider>
);

const menuButton = () => screen.getByRole('button', { name: 'Menu' });
const menu = () => screen.getByRole('navigation', { name: 'Principal' });
/** [texto, endereço] de cada item. */
const items = () => within(menu()).getAllByRole('listitem').map((li) => [li.textContent, li.querySelector('a')?.getAttribute('href') ?? null]);

describe('barra do topo', () => {
  it('a marca leva ao início e traz o ícone antes do nome, fora do leitor de tela', () => {
    render(<TopBar />);
    const brand = screen.getByRole('link', { name: 'Luzômetro' });
    expect(brand).toHaveAttribute('href', '#inicio');
    const icon = brand.querySelector('svg');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(brand.firstElementChild).toBe(icon);
  });

  it('o nome do lugar é o botão de trocar', () => {
    const { rerender } = render(<TopBar place={changeCity('Fortaleza')} />);
    expect(screen.getByRole('link', { name: 'Fortaleza: trocar cidade' })).toHaveAttribute('href', '#busca');
    rerender(<TopBar place={changeState('Ceará')} />);
    expect(screen.getByRole('link', { name: 'Ceará: trocar estado' })).toHaveAttribute('href', '#inicio');
    rerender(<TopBar />);
    expect(screen.queryByRole('link', { name: /trocar/ })).not.toBeInTheDocument();
  });

  it('a linha fina do celular só aparece com progresso', () => {
    const { container, rerender } = render(<TopBar progress={0.5} />);
    const line = () => container.querySelector('header > div[aria-hidden="true"]');
    expect(line()).toBeInTheDocument();
    rerender(<TopBar />);
    expect(line()).not.toBeInTheDocument();
  });
});

describe('menu na janela larga', () => {
  it('os itens à vista, com "Estou sem luz" em destaque no fim', () => {
    wideWindow();
    render(<TopBar />);
    expect(screen.queryByRole('button', { name: 'Menu' })).not.toBeInTheDocument();
    expect(items()).toEqual([
      ['Para empresas', '#empresas'],
      ['Para prefeituras', '#prefeituras'],
      ['Sobre o projeto', '#sobre'],
      ['Estou sem luz', '#sem-luz'],
    ]);
  });

  it('marca o item da página aberta', () => {
    wideWindow();
    render(<TopBar current="companies" />);
    expect(within(menu()).getAllByRole('link', { current: true }).map((a) => a.textContent)).toEqual(['Para empresas']);
  });
});

describe('menu na janela estreita', () => {
  it('fechado até o toque; aberto, começa pelo mais urgente e termina na página inicial', async () => {
    const user = userEvent.setup();
    render(bar());
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: 'Principal' })).not.toBeInTheDocument();
    await user.click(menuButton());
    expect(menuButton()).toHaveAttribute('aria-expanded', 'true');
    expect(menuButton()).toHaveAttribute('aria-controls', menu().id);
    expect(items()).toEqual([
      ['Estou sem luz', '#sem-luz'],
      ['Para empresas', '#empresas'],
      ['Para prefeituras', '#prefeituras'],
      ['Sobre o projeto', '#sobre'],
      ['Página inicial', '#inicio'],
    ]);
    await user.click(menuButton());
    expect(screen.queryByRole('navigation', { name: 'Principal' })).not.toBeInTheDocument();
  });

  it('Esc fecha e devolve o foco ao botão', async () => {
    const user = userEvent.setup();
    render(bar());
    await user.click(menuButton());
    await user.tab();
    expect(screen.getByRole('link', { name: 'Estou sem luz' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('navigation', { name: 'Principal' })).not.toBeInTheDocument();
    expect(menuButton()).toHaveFocus();
  });

  it('fecha ao escolher um item, ao tocar fora e quando o foco sai', async () => {
    const user = userEvent.setup();
    render(
      <>
        {bar()}
        <button type="button">fora</button>
      </>,
    );
    const closed = () => { expect(screen.queryByRole('navigation', { name: 'Principal' })).not.toBeInTheDocument(); };
    await user.click(menuButton());
    await user.click(screen.getByRole('link', { name: 'Para empresas' }));
    closed();
    await user.click(menuButton());
    await user.click(document.body);
    closed();
    await user.click(menuButton());
    act(() => { screen.getByRole('button', { name: 'fora' }).focus(); });
    closed();
  });

  it('o menu aberto não volta sozinho depois que a janela alarga e estreita', async () => {
    const user = userEvent.setup();
    const setWide = rotatingWindow();
    render(bar());
    await user.click(menuButton());
    setWide(true);
    expect(screen.queryByRole('button', { name: 'Menu' })).not.toBeInTheDocument();
    setWide(false);
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation', { name: 'Principal' })).not.toBeInTheDocument();
  });

  // O iPhone só manda o toque à página quando o elemento tem o cursor de clique.
  it('aberto, a faixa da barra também recebe o toque que fecha', async () => {
    const user = userEvent.setup();
    render(bar());
    expect(screen.getByRole('banner')).not.toHaveClass('cursor-pointer');
    await user.click(menuButton());
    expect(screen.getByRole('banner')).toHaveClass('cursor-pointer');
    await user.click(screen.getByRole('banner'));
    expect(screen.queryByRole('navigation', { name: 'Principal' })).not.toBeInTheDocument();
  });

  it('o item da página aberta tem sublinhado, não só outra cor', async () => {
    const user = userEvent.setup();
    render(<MenuStateProvider navigationId={1}><TopBar current="companies" /></MenuStateProvider>);
    await user.click(menuButton());
    const current = within(menu()).getByRole('link', { current: true });
    expect(current).toHaveTextContent('Para empresas');
    expect(current).toHaveClass('aria-[current=true]:underline');
  });
});
