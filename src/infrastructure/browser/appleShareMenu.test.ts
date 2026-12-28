import { describe, expect, it } from 'vitest';
import { installsByShareMenu } from './appleShareMenu.ts';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const SAFARI = `${IPHONE} Version/26.4 Mobile/15E148 Safari/604.1`;
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15';
const device = (userAgent: string, maxTouchPoints = 5, standalone?: boolean) => ({ userAgent, maxTouchPoints, standalone });

describe('instalar pelo menu Compartilhar (iPhone e iPad)', () => {
  it.each([
    ['Safari no iPhone', device(SAFARI, 5, false)],
    ['Chrome no iPhone', device(`${IPHONE} CriOS/143.0.0.0 Mobile/15E148 Safari/604.1`)],
    ['iPad, que se apresenta como Mac', device(MAC, 5, false)],
  ])('%s: sim', (_name, navigator) => {
    expect(installsByShareMenu(navigator)).toBe(true);
  });

  it.each([
    ['aberto pelo ícone da tela inicial', device(SAFARI, 5, true)],
    ['dentro do Instagram, sem essa opção no menu', device(`${IPHONE} Mobile/15E148 Instagram 400.0.0.0`)],
    ['dentro do Facebook', device(`${SAFARI} [FBAN/FBIOS;FBAV/500.0]`)],
    ['Safari no Mac', device(MAC, 0)],
    ['Chrome no Android', device('Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36')],
    ['Chrome no Windows com tela de toque', device('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36', 10)],
  ])('%s: não', (_name, navigator) => {
    expect(installsByShareMenu(navigator)).toBe(false);
  });
});
