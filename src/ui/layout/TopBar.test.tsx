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
});
