#!/usr/bin/env node
/**
 * Build the standalone Draft Canvas DSH plugin into the repository root.
 *
 *   lib/index.js   Host face (ESM). Exports name and a no-op apply(); the Client face does the work.
 *   lib/client.js  Client face: one lazy-CommonJS script wrapped for window.__ModuleLoader__.
 *
 * @draft-canvas/core and @draft-canvas/ui are bundled from packages/core/src and packages/ui/src.
 * React, ReactDOM and every @deepseek-ai/* module come from the DSH platform module table at runtime
 * and stay as require(...) calls; they are never bundled.
 *
 * The built files are committed, so `dsh plugin add github:chenzhao1221/draft-canvas-dsh` works
 * without a build step.
 */
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeThirdPartyLicenses } from './bundle-licenses.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = join(ROOT, 'packages', 'hosts', 'dsh');
const LIB = join(ROOT, 'lib');
const PLUGIN_ID = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).name;

/** DSH version the host is written against (shown by the panel; not a runtime pin). */
const MIN_DSH_VERSION = '0.2.2';
const PLATFORM_MODULES = ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client'];
const FORBIDDEN = ['react', 'react-dom', 'scheduler', '@deepseek-ai'];

const WRAPPER_HEAD =
  'window.__ModuleLoader__.load({id:' + JSON.stringify(PLUGIN_ID) + ',factory:require=>{var module={exports:{}};var exports=module.exports;Object.defineProperty(exports,Symbol.toStringTag,{value:"Module"});';
const WRAPPER_TAIL = 'return module.exports}});';

function packageOfInput(input) {
  const parts = input.split(/[\\/]/);
  const index = parts.lastIndexOf('node_modules');
  if (index < 0 || index === parts.length - 1) return undefined;
  const first = parts[index + 1];
  return first.startsWith('@') ? first + '/' + (parts[index + 2] ?? '') : first;
}

mkdirSync(LIB, { recursive: true });
// The skill ships at the repository root so it is part of the installed package.
cpSync(join(HOST, 'skill'), join(ROOT, 'skill'), { recursive: true });
cpSync(join(HOST, 'cordis.patch.yml'), join(ROOT, 'cordis.patch.yml'));

await build({
  entryPoints: [join(HOST, 'src', 'host.ts')],
  outfile: join(LIB, 'index.js'),
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'es2022',
  legalComments: 'none',
  logLevel: 'warning',
});

const clientFile = join(LIB, 'client.js');
const result = await build({
  entryPoints: [join(HOST, 'src', 'client', 'index.ts')],
  outfile: clientFile,
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  jsx: 'automatic',
  minify: true,
  legalComments: 'none',
  external: PLATFORM_MODULES,
  alias: {
    '@draft-canvas/core': join(ROOT, 'packages', 'core', 'src', 'index.ts'),
    '@draft-canvas/ui': join(ROOT, 'packages', 'ui', 'src', 'index.ts'),
  },
  define: { 'process.env.NODE_ENV': '"production"', __DSH_HOST_VERSION__: JSON.stringify(MIN_DSH_VERSION) },
  banner: { js: WRAPPER_HEAD },
  footer: { js: WRAPPER_TAIL },
  logLevel: 'warning',
  metafile: true,
});

const problems = [];
const bundled = new Set();
for (const input of Object.keys(result.metafile.inputs)) {
  const pkg = packageOfInput(input);
  if (pkg === undefined) continue;
  bundled.add(pkg);
  if (FORBIDDEN.some((name) => pkg === name || pkg.startsWith(name + '/'))) problems.push('platform package bundled: ' + input);
}
const code = readFileSync(clientFile, 'utf8');
if (!code.startsWith(WRAPPER_HEAD)) problems.push('lib/client.js lacks the DSH lazy-CJS wrapper head');
if (!code.trimEnd().endsWith(WRAPPER_TAIL)) problems.push('lib/client.js lacks the wrapper tail');
for (const match of code.slice(WRAPPER_HEAD.length).matchAll(/(?<![\w$.])require\s*\(\s*([^)]*?)\s*\)/g)) {
  const lit = /^(["'`])([^"'`]*)\1$/.exec(match[1] ?? '');
  if (lit === null || !PLATFORM_MODULES.includes(lit[2])) problems.push('lib/client.js requires outside platform table: ' + match[1]);
}
if (!existsSync(join(ROOT, 'skill', 'draft-fence', 'SKILL.md'))) problems.push('skill/draft-fence/SKILL.md missing');

writeThirdPartyLicenses(ROOT, Object.keys(result.metafile.inputs));

if (problems.length) {
  for (const p of problems) console.error('build: ' + p);
  process.exit(1);
}
console.log('built lib/index.js and lib/client.js for ' + PLUGIN_ID);
console.log('bundled packages: ' + ([...bundled].sort().join(', ') || '(none)'));
console.log('platform modules kept as require(): ' + PLATFORM_MODULES.join(', '));
