import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataUnavailableError } from '../../application/errors.ts';
import { PROJECT_CODE_URL } from '../../domain/rules/project/links.ts';
import { fakeGateway } from '../../test/fakeGateway.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { Footer } from './Footer.tsx';

const withoutShowcase = () => fakeGateway({ getShowcase: () => Promise.reject(new DataUnavailableError('x')) });

/** Os links de uma coluna: [texto, endereço]. */
function column(name: string) {
  const list = screen.getByRole('list', { name });
  return within(list).getAllByRole('link').map((a) => [a.firstChild?.textContent, a.getAttribute('href')]);
}

describe('rodapé', () => {
  it('quatro colunas, cada link com o endereço da página dele', async () => {
    renderWithProviders(<Footer />);
    await screen.findByText('Anuncie');
    expect(column('Falta de luz')).toEqual([
      ['Estou sem luz', '#sem-luz'],
      ['Tempo sem luz', '#tempo-sem-luz'],
      ['Seus direitos', '#direitos'],
      ['Seu negócio', '#prepare-seu-negocio'],
    ]);
    expect(column('Energia solar')).toEqual([
      ['Calculadora solar', '#calculadora-solar'],
      ['Taxação do sol', '#taxacao-do-sol'],
    ]);
    expect(column('Consultar')).toEqual([
      ['Cidades', '#busca'],
      ['Distribuidoras', '#distribuidoras'],
      ['Comparar cidades', '#comparar-cidades'],
      ['Seu município', '#relatorio-do-municipio'],
      ['Para empresas', '#empresas'],
      ['Para prefeituras', '#prefeituras'],
    ]);
    expect(column('Projeto')).toEqual([
      ['Sobre o projeto', '#sobre'],
      ['Use no Claude', '#mcp'],
      ['Privacidade', '#privacidade'],
      ['Anuncie', 'https://forms.example/anunciar'],
    ]);
    expect(screen.getByRole('navigation', { name: 'Rodapé' })).toBeInTheDocument();
  });

  it('a marca leva ao início; o Instagram e o GitHub da API abrem em outra aba', () => {
    renderWithProviders(<Footer />);
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'Luzômetro' })).toHaveAttribute('href', '#inicio');
    expect(footer.getByText('A energia da sua cidade, mês a mês')).toBeInTheDocument();
    const instagram = footer.getByRole('link', { name: /^Instagram\s*do Luzômetro \(abre em nova aba\)$/ });
    expect(instagram).toHaveAttribute('href', 'https://www.instagram.com/projetoluzometro/');
    const github = footer.getByRole('link', { name: /^GitHub\s*com o código do projeto \(abre em nova aba\)$/ });
    expect(github).toHaveAttribute('href', PROJECT_CODE_URL);
    for (const link of [instagram, github]) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener');
    }
    expect(instagram.compareDocumentPosition(github)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('o anúncio abre o formulário em outra aba, e o link avisa', async () => {
    renderWithProviders(<Footer />);
    const link = await screen.findByRole('link', { name: /^Anuncie\s*\(abre o Google Forms em nova aba\)$/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener');
  });

  it('sem o formulário, o resto do rodapé fica e o anúncio some', async () => {
    renderWithProviders(<Footer />, withoutShowcase());
    const credit = await screen.findByRole('link', { name: /Alpha Pixel Studio/ });
    expect(credit).toHaveAttribute('href', 'https://alphapixelstudio.com.br');
    expect(credit.closest('p')).toHaveTextContent('Desenvolvido por Alpha Pixel Studio');
    expect(screen.getByText('Dados públicos da ANEEL, do Inmetro e da NASA')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Anuncie/ })).not.toBeInTheDocument();
  });
});
