import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TopBar } from './TopBar.tsx';

describe('barra do topo', () => {
  it('a marca leva o ícone de luz antes do nome, fora do leitor de tela', () => {
    render(<TopBar placeName="Fortaleza" progress={0} />);
    const brand = screen.getByRole('link', { name: 'Luzômetro' });
    const icon = brand.querySelector('svg');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(brand.firstElementChild).toBe(icon);
  });

  it('com progresso, a linha fina do celular', () => {
    const { container } = render(<TopBar placeName="Fortaleza" progress={0.5} />);
    expect(container.querySelector('header > div[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('o botão da direita troca de cidade, ou faz o que a página pedir', () => {
    const { rerender } = render(<TopBar placeName="Fortaleza" />);
    expect(screen.getByRole('link', { name: 'Trocar cidade' })).toHaveAttribute('href', '#busca');
    rerender(<TopBar placeName="Estou sem luz" action={{ href: '#inicio', text: 'Página inicial', icon: 'lampada' }} />);
    expect(screen.getByRole('link', { name: 'Página inicial' })).toHaveAttribute('href', '#inicio');
    expect(screen.queryByRole('link', { name: 'Trocar cidade' })).not.toBeInTheDocument();
  });

  it('sem progresso, sem a linha fina', () => {
    const { container } = render(<TopBar placeName="As distribuidoras do Ceará" />);
    expect(container.querySelector('header > div[aria-hidden="true"]')).not.toBeInTheDocument();
  });
});
