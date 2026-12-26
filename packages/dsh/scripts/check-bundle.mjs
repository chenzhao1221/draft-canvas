#!/usr/bin/env node
/**
 * Self-check of the committed plugin bundle at the repository root. Writes nothing.
 *
 *  - package.json name is draft-canvas-dsh, not private, no runtime dependencies, no "*" versions;
 *  - cordis.patch.yml inserts exactly the package name;
 *  - lib/client.js starts with the DSH lazy-CJS wrapper whose id is the package name, and ends with the tail;
 *  - every require(...) in lib/client.js is one of react, react/jsx-runtime, react-dom, react-dom/client;
 *  - evaluating lib/client.js once with a fake window.__ModuleLoader__ registers that id and exports apply and inject;
 *  - lib/index.js exports the package name and an apply function;
 *  - every manifest target and skill/draft-fence/SKILL.md exist.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PLATFORM_MODULES = ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client'];
const problems = [];
const problem = (m) => problems.push(m);

const manifest = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const ID = manifest.name;
if (ID !== 'draft-canvas-dsh') problem('package name is ' + ID);
if (manifest.private === true) problem('package.json is private');
for (const field of ['dependencies', 'optionalDependencies', 'bundledDependencies']) {
  if (manifest[field] !== undefined) problem('package.json has runtime ' + field);
}
if (/"\*"/.test(JSON.stringify({ d: manifest.dependencies, p: manifest.peerDependencies }))) problem('"*" dependency version');
if (manifest.dsh?.bundle?.patch !== './cordis.patch.yml') problem('dsh.bundle.patch is not ./cordis.patch.yml');
if (manifest.dsh?.client?.platform !== 'web') problem('dsh.client.platform is not web');

const patch = readFileSync(join(ROOT, 'cordis.patch.yml'), 'utf8');
const names = [...patch.matchAll(/^\s*name:\s*['"]?([^'"\s]+)['"]?\s*$/gm)].map((m) => m[1]);
if (names.length !== 1 || names[0] !== ID) problem('cordis.patch.yml names ' + JSON.stringify(names) + ', expected ' + ID);

const targets = [];
const collect = (v) => {
  if (typeof v === 'string') targets.push(v);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) collect(x);
};
collect(manifest.main);
collect(manifest.exports);
for (const f of manifest.files ?? []) targets.push('./' + f);
for (const t of new Set(targets)) if (!existsSync(join(ROOT, t))) problem('manifest points at missing ' + t);
if (!existsSync(join(ROOT, 'skill', 'draft-fence', 'SKILL.md'))) problem('skill/draft-fence/SKILL.md missing');

const head =
  'window.__ModuleLoader__.load({id:' + JSON.stringify(ID) + ',factory:require=>{var module={exports:{}};var exports=module.exports;Object.defineProperty(exports,Symbol.toStringTag,{value:"Module"});';
const tail = 'return module.exports}});';
const client = readFileSync(join(ROOT, 'lib', 'client.js'), 'utf8');
if (!client.startsWith(head)) problem('lib/client.js does not start with the wrapper for id ' + ID);
if (!client.trimEnd().endsWith(tail)) problem('lib/client.js does not end with ' + tail);
const requires = new Set();
for (const m of client.slice(head.length).matchAll(/(?<![\w$.])require\s*\(\s*([^)]*?)\s*\)/g)) {
  const lit = /^(["'`])([^"'`]*)\1$/.exec(m[1] ?? '');
  requires.add(lit ? lit[2] : '(non-literal)');
  if (!lit || !PLATFORM_MODULES.includes(lit[2])) problem('lib/client.js requires ' + m[1]);
}

function stub(label) {
  const target = function () {};
  return new Proxy(target, {
    get(_t, key) {
      if (typeof key === 'symbol') return undefined;
      if (key === '__esModule') return true;
      if (key === 'then') return undefined;
      return stub(label + '.' + String(key));
    },
    apply() { return stub(label + '()'); },
    construct() { return stub('new ' + label); },
  });
}
let loaded;
const sandbox = {
  window: { __ModuleLoader__: { load(def) { loaded = def; } } },
  console, setTimeout, clearTimeout, queueMicrotask,
};
sandbox.self = sandbox.window;
try {
  vm.runInNewContext(client, sandbox, { filename: 'lib/client.js' });
  if (!loaded) problem('client bundle did not call window.__ModuleLoader__.load');
  else {
    if (loaded.id !== ID) problem('client bundle registered id ' + loaded.id);
    const exported = loaded.factory((spec) => stub(spec));
    if (typeof exported.apply !== 'function') problem('client exports.apply is not a function');
    if (!Array.isArray(exported.inject)) problem('client exports.inject is not an array');
    else console.log('client inject:', exported.inject.join(', '));
  }
} catch (error) {
  problem('client bundle failed to evaluate: ' + (error && error.message));
}

try {
  const host = await import(pathToFileURL(join(ROOT, 'lib', 'index.js')).href);
  if (typeof host.apply !== 'function') problem('lib/index.js does not export apply()');
  if (host.name !== ID) problem('lib/index.js exports name ' + host.name);
} catch (error) {
  problem('lib/index.js failed to import: ' + (error && error.message));
}

if (problems.length) {
  for (const p of problems) console.error('check-bundle: ' + p);
  process.exit(1);
}
console.log('check-bundle: ok (' + ID + ', client requires: ' + ([...requires].join(', ') || 'none') + ')');
