import { describe, expect, it } from 'vitest';
import { ConfigError, readConfig } from './config.ts';

describe('VITE_API_URL', () => {
  it('aceita origem e caminho, sem barra no fim', () => {
    expect(readConfig({ VITE_API_URL: 'http://127.0.0.1:8000' })).toEqual({ apiUrl: 'http://127.0.0.1:8000' });
    expect(readConfig({ VITE_API_URL: ' https://dados.example/api/ ' })).toEqual({ apiUrl: 'https://dados.example/api' });
  });

  it.each([undefined, '', '   '])('exige o endereço (%s)', (value) => {
    expect(() => readConfig(value === undefined ? {} : { VITE_API_URL: value })).toThrow(ConfigError);
  });

  it.each(['ftp://x.example', 'localhost:8000', 'https://x.example/?a=1', 'https://user:pw@x.example', 'https://x.example/#a'])(
    'recusa %s',
    (value) => {
      expect(() => readConfig({ VITE_API_URL: value })).toThrow(/VITE_API_URL inválido/);
    },
  );
});
