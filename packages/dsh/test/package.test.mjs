// Package-level checks for the standalone plugin: manifest, bundle identity, and skill text.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

test('root manifest is a publishable DSH bundle named draft-canvas-dsh', () => {
  assert.equal(manifest.name, 'draft-canvas-dsh');
  assert.notEqual(manifest.private, true);
  assert.equal(manifest.dependencies, undefined);
  assert.equal(manifest.main, './lib/index.js');
  assert.equal(manifest.exports['./client'].default, './lib/client.js');
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml');
  assert.deepEqual(manifest.dsh.client.inject, [
    '@deepseek-ai/dsh-client-ui-sidebar-right',
    '@deepseek-ai/dsh-api-session-controller',
    '@deepseek-ai/dsh-client-ui-conversation',
    '@deepseek-ai/dsh-client-ui-session',
    '@deepseek-ai/dsh-client-locale',
    '@deepseek-ai/dsh-client-ui-theme',
  ]);
});

test('cordis patch inserts the package name', () => {
  const patch = readFileSync(join(ROOT, 'cordis.patch.yml'), 'utf8');
  assert.match(patch, /name:\s*['"]?draft-canvas-dsh['"]?/);
  assert.doesNotMatch(patch, /@draft-canvas\/host-dsh/);
});

test('host face exports the package name and apply()', async () => {
  const host = await import(pathToFileURL(join(ROOT, 'lib', 'index.js')).href);
  assert.equal(host.name, 'draft-canvas-dsh');
  assert.equal(typeof host.apply, 'function');
});

test('client bundle is registered under the package name and bundles core and ui', () => {
  const client = readFileSync(join(ROOT, 'lib', 'client.js'), 'utf8');
  assert.ok(client.startsWith('window.__ModuleLoader__.load({id:"draft-canvas-dsh"'));
  assert.ok(!client.includes('@draft-canvas/host-dsh",factory'));
  // Sidebar tab registration and the shared panel are present in the bundle.
  assert.ok(client.includes('sidebar.right.pane.tab'));
  assert.ok(client.includes('conversation.session.header.actions'));
});

test('skill ships at the repository root', () => {
  assert.ok(existsSync(join(ROOT, 'skill', 'draft-fence', 'SKILL.md')));
});
