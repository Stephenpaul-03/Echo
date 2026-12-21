import { spawnSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validatePocketMetroExport } from './validate-pocket-metro.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exportDir = path.join(root, 'dist', 'pocket-metro-export');
const artifactDir = path.join(root, 'dist', 'pocket-metro');
const archive = path.join(artifactDir, 'Echo-Reborn-Pocket-Metro.zip');

function run(command, args, { cwd = root, capture = false } = {}) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit', env: { ...process.env, CI: '1', EXPO_NO_TELEMETRY: '1' } });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} failed (exit ${result.status})`);
  return result.stdout?.trim();
}
const expo = path.join(root, 'node_modules', 'expo', 'bin', 'cli');
await rm(exportDir, { recursive: true, force: true });
await mkdir(artifactDir, { recursive: true });
await rm(archive, { force: true });
run(process.execPath, [expo, 'export', '--platform', 'android', '--no-bytecode', '--dump-assetmap', '--output-dir', exportDir]);
const configJson = run(process.execPath, [expo, 'config', '--json', '--type', 'public'], { capture: true });
await writeFile(path.join(exportDir, 'app.config.json'), configJson + '\n');
const config = JSON.parse(await readFile(path.join(exportDir, 'app.config.json'), 'utf8'));
if (!config.android?.package || !config.name) throw new Error('Expo config is missing Android app identity.');
const scheme = Array.isArray(config.scheme) ? config.scheme[0] : config.scheme;
const metadata = {
  package: config.android.package,
  appName: config.name,
  scheme: scheme || `exp+${config.slug}`,
  branch: process.env.GITHUB_REF_NAME || run('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { capture: true }),
  gitSha: run('git', ['rev-parse', 'HEAD'], { capture: true }),
  commitMessage: run('git', ['log', '-1', '--format=%s'], { capture: true }),
  createdAt: new Date().toISOString(),
};
await writeFile(path.join(exportDir, 'pocket-metro.json'), JSON.stringify(metadata, null, 2) + '\n');
const validated = await validatePocketMetroExport(exportDir);
run('zip', ['-q', '-r', archive, '.'], { cwd: exportDir });
run('unzip', ['-tq', archive]);
console.log(`Pocket Metro bundle: ${archive} (${validated.files.length} verified files, ${validated.assetCount} asset routes)`);
