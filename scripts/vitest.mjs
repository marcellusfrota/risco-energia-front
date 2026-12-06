// Inicia o Vitest com a letra da unidade em maiúsculo.
//
// No Windows, quando o terminal abre a pasta como "c:\..." (o VS Code faz isso), o Vitest 5.1
// carrega o módulo "vitest" duas vezes, e os ganchos (afterEach, beforeAll) falham com
// "failed to find the current suite". Verificado em 2026-12-05: com "C:\..." tudo passa, e a
// opção `root` do Vite não resolve. Os argumentos seguem para o Vitest sem mudança.
import { pathToFileURL } from 'node:url';

const cwd = process.cwd();
const normalized = cwd.replace(/^[a-z]:/, (drive) => drive.toUpperCase());
if (normalized !== cwd) process.chdir(normalized);

await import(pathToFileURL(`${normalized}/node_modules/vitest/vitest.mjs`).href);
