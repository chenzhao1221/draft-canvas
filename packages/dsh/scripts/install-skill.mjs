#!/usr/bin/env node
/**
 * Optional: copy skill/draft-fence/SKILL.md to <DSH_HOME or ~/.dsh>/skills/draft-fence/SKILL.md.
 * Without --write it only prints what it would do. It never overwrites a different existing file unless --force.
 */
import { existsSync, mkdirSync, readFileSync, copyFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(ROOT, 'skill', 'draft-fence', 'SKILL.md');
const home = process.env.DSH_HOME || join(homedir(), '.dsh');
const target = join(home, 'skills', 'draft-fence', 'SKILL.md');
const write = process.argv.includes('--write');
const force = process.argv.includes('--force');

console.log('source: ' + source);
console.log('target: ' + target);
if (existsSync(target)) {
  if (readFileSync(target, 'utf8') === readFileSync(source, 'utf8')) {
    console.log('already installed and identical.');
    process.exit(0);
  }
  if (!force) {
    console.log('a different draft-fence skill already exists; pass --force to replace it.');
    process.exit(write ? 1 : 0);
  }
}
if (!write) {
  console.log('dry run: add --write to copy the skill.');
  process.exit(0);
}
mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);
console.log('installed. Start a new Session so the agent picks it up.');
