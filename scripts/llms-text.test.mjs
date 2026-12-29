import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

// A licença deixa ler e usar, mas não vender (o mesmo cuidado de "Sobre o projeto").
it('o llms.txt diz que o código está publicado, sem chamar de aberto', () => {
  const text = readFileSync('public/llms.txt', 'utf8');
  expect(text).toMatch(/^## Código publicado$/m);
  expect(text).not.toMatch(/código aberto|open source/i);
});
