import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Validate the files Pocket Metro reads, including paths derived from assetmap.json. */
export async function validatePocketMetroExport(directory) {
  const root = path.resolve(directory);
  const readJson = async name => JSON.parse(await readFile(path.join(root, name), 'utf8'));
  const metadata = await readJson('metadata.json');
  const platforms = metadata.fileMetadata;
  if (!platforms?.android || Object.keys(platforms).some(platform => platform !== 'android')) {
    throw new Error('Create a fresh Android-only export with --platform android.');
  }
  const bundlePath = platforms.android.bundle;
  if (typeof bundlePath !== 'string' || !bundlePath.endsWith('.js')) {
    throw new Error('Pocket Metro requires Android JavaScript. Export with --no-bytecode.');
  }
  const config = await readJson('app.config.json');
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Invalid app.config.json.');
  const assetmap = await readJson('assetmap.json');
  if (!assetmap || typeof assetmap !== 'object' || Array.isArray(assetmap)) throw new Error('Invalid assetmap.json.');
  const routes = new Map();
  for (const asset of Object.values(assetmap)) {
    const { httpServerLocation, name, type, scales, fileHashes } = asset ?? {};
    if (typeof httpServerLocation !== 'string' || typeof name !== 'string' || !name || /[/\\?#]/.test(name)
      || typeof type !== 'string' || !/^[a-z0-9]+$/i.test(type) || !Array.isArray(scales)
      || !Array.isArray(fileHashes) || scales.length !== fileHashes.length) throw new Error('Invalid Expo asset map entry.');
    const location = '/' + httpServerLocation.replace(/^\/+|\/+$/g, '');
    if (location !== '/assets' && !location.startsWith('/assets/')) throw new Error('Asset routes must be under /assets.');
    scales.forEach((scale, index) => {
      const hash = fileHashes[index];
      if (typeof scale !== 'number' || !Number.isFinite(scale) || scale <= 0 || typeof hash !== 'string' || !/^[a-f0-9]+$/i.test(hash)) {
        throw new Error('Invalid asset scale or file hash.');
      }
      const route = `${location}/${name}${scale === 1 ? '' : `@${scale}x`}.${type}`;
      // Pocket Metro and Expo keep the first file when the same scale repeats.
      if (!routes.has(route)) routes.set(route, `assets/${hash}`);
    });
  }
  const files = [...new Set([bundlePath, ...routes.values(), ...(platforms.android.assets ?? []).map(asset => asset.path)])];
  const missing = [];
  for (const file of files) {
    if (typeof file !== 'string' || !file.split('/').every(segment => /^[\w.-]+$/.test(segment) && segment !== '.' && segment !== '..')) {
      throw new Error(`Unsafe export path: ${file}`);
    }
    try { if (!(await stat(path.join(root, file))).isFile()) missing.push(file); }
    catch (error) { if (error.code === 'ENOENT') missing.push(file); else throw error; }
  }
  if (missing.length) throw new Error(`Files missing from Pocket Metro export:\n${missing.join('\n')}`);
  return { bundlePath, assetCount: routes.size, files };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (!process.argv[2]) throw new Error('Usage: node scripts/validate-pocket-metro.mjs <export-directory>');
    const result = await validatePocketMetroExport(process.argv[2]);
    console.log(`Pocket Metro export validated: ${result.files.length} files, ${result.assetCount} asset routes.`);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
