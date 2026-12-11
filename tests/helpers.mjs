import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const skill = (name, file) => join(ROOT, 'plugins/product-harness/skills', name, file);

// Writes a throwaway project from a { path: content } map and returns its folder.
export function project(files) {
  const dir = mkdtempSync(join(tmpdir(), 'product-harness-'));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }
  return dir;
}

// Removes the folder afterwards only when project() made it: the examples are passed as dir too.
export function run(script, args, dir = ROOT) {
  const result = spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: 'utf8' });
  if (dir.startsWith(join(tmpdir(), 'product-harness-'))) rmSync(dir, { recursive: true, force: true });
  return { code: result.status, out: result.stdout + result.stderr };
}
