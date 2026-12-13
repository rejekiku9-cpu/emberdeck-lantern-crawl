// EMBERDECK - A make.fun game submission. This program copies game/ and screenshots/ from its own directory
// into MAKEFUN_OUTPUT_DIR (default /output) and generates dossier.json describing the entry for the scorer.
// It follows the makefun-game.ts API: writes the required directories and builds the dossier with caps.

import { cpSync, existsSync, mkdirSync, writeFileSync, openSync, closeSync, lstatSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES } from './vendor/makefun-game.ts';

const THIS_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Ensure output directory exists before copying
mkdirSync(OUTPUT_DIR, { recursive: true });

// Copy game directory contents
cpSync(join(THIS_DIR, 'game'), join(OUTPUT_DIR, 'game'), { recursive: true });

// Copy screenshots if present (optional but recommended)
mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });
if (existsSync(join(THIS_DIR, 'screenshots'))) {
  cpSync(join(THIS_DIR, 'screenshots'), join(OUTPUT_DIR, 'screenshots'), { recursive: true });
}

// Submission caps: match what the scorer expects
// - text_max_bytes: 163840 bytes of source text in dossier
// - screenshots: max 4 images, each max 262144 bytes
// - game_max_files: 993 files in game/
// - game_max_bytes: 50331648 bytes total in game/
// - game_path_max_bytes: 1000 bytes max per file path
const SUBMISSION_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierJson = buildDossier(OUTPUT_DIR, SUBMISSION_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierJson);
} catch (err) {
  if (!(err instanceof DossierError)) {
    throw err;
  }
  // Print all refusals on DossierError and exit with code 1
  const report = formatRefusals(OUTPUT_DIR, 'game', SUBMISSION_CAPS, err);
  console.error(report);
  process.exitCode = 1;
}

// Produce a human-readable report of what buildDossier refused
function formatRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps, err: Error): string {
  let found: string[] = [];
  try {
    found = computeRefusals(dir, root, caps);
  } catch {
    // Files may disappear during the walk; the error message still conveys why it was refused
  }
  
  if (found.length === 0) {
    return `main.ts: no dossier.json written: ${err.message}`;
  }
  
  const reasonWord = found.length === 1 ? 'reason' : 'reasons';
  const header = `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length} ${reasonWord}):`;
  const lines = [`${header}`, ...found.map(l => `  ${l}`), `(buildDossier stopped at the first it met: ${err.message})`];
  return lines.join('\n');
}

// Walk game/screenshots/ and collect any refusals with the cap that was exceeded
function computeRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const issues: string[] = [];
  
  const formatNum = (n: number) => n.toLocaleString('en-US');
  const getCap = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined => {
    return (caps as Record<string, number | undefined>)[`${root}_${k}`];
  };
  
  const isDir = (p: string): boolean => {
    try {
      return lstatSync(p).isDirectory();
    } catch {
      return false;
    }
  };
  
  const listDir = (p: string): import('node:fs').Dirent[] => {
    try {
      return readdirSync(p, { withFileTypes: true });
    } catch {
      issues.push(`dossier: ${p} cannot be read`);
      return [];
    }
  };

  // Check game/ tree structure
  const gameDir = join(dir, 'game');
  const maxEntries = getCap('max_files') ?? Infinity;
  const maxBytes = getCap('max_bytes') ?? Infinity;
  const maxPathLen = getCap('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  
  if (!isDir(gameDir)) {
    issues.push(`dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
    return issues;
  }

  const files: { path: string; bytes: number }[] = [];
  const dirs: string[] = [];
  const longPaths: string[] = [];
  const topDirs = new Map<string, number>();
  let count = 0;
  const stack = [''];

  while (stack.length > 0) {
    const rel = stack.pop()!;
    const entries = listDir(rel === '' ? gameDir : join(gameDir, rel));
    for (const e of entries) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      const pathBytes = Buffer.byteLength(path);
      if (pathBytes > maxPathLen) {
        longPaths.push(`dossier cap: ${root}/${path} is a path of ${formatNum(pathBytes)} bytes (max ${formatNum(maxPathLen)})`);
      }
      count++;
      const top = path.split('/')[0]!;
      const st = lstatSync(join(gameDir, path));
      if (st.isDirectory()) {
        dirs.push(path);
        stack.push(path);
      } else if (st.isFile()) {
        files.push({ path, bytes: st.size });
      } else {
        issues.push(`dossier: ${root}/${path} is a symbolic link or special file (${root}/ holds plain files and directories only)`);
      }
      if (rel !== '') {
        topDirs.set(top, (topDirs.get(top) ?? 0) + 1);
      }
    }
  }

  issues.push(...longPaths.slice(0, 5));
  if (longPaths.length > 5) {
    issues.push(`dossier cap: ... and ${formatNum(longPaths.length - 5)} more paths under ${root}/ over ${formatNum(maxPathLen)} bytes`);
  }
  if (count > maxEntries) {
    const top3 = [...topDirs].sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([t, c]) => `${root}/${t}/ (${formatNum(c)})`);
    issues.push(`dossier cap: ${root}/ has ${formatNum(count)} files and directories (max ${formatNum(maxEntries)})${top3.length > 0 ? `; the most in ${top3.join(', ')}` : ''}`);
  }
  const totalSize = files.reduce((s, f) => s + f.bytes, 0);
  if (totalSize > maxBytes) {
    const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3)
      .map(f => `${root}/${f.path} (${formatNum(f.bytes)} bytes)`);
    issues.push(`dossier cap: ${root}/'s files come to ${formatNum(totalSize)} bytes (max ${formatNum(maxBytes)}); the largest: ${largest.join(', ')}`);
  }

  // Check for index.html
  const indexFile = files.find(f => f.path === 'index.html');
  if (dirs.includes('index.html')) {
    issues.push(`dossier: ${root}/index.html is a directory, not the page`);
  } else if (indexFile === undefined) {
    issues.push(`dossier: ${root}/index.html is missing (the page a browser opens, at ${root}/'s root)`);
  } else if (indexFile.bytes > INDEX_HTML_MAX_BYTES) {
    issues.push(`dossier cap: ${root}/index.html is ${formatNum(indexFile.bytes)} bytes (max ${formatNum(INDEX_HTML_MAX_BYTES)})`);
  }

  // Check screenshots
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);

  if (!isDir(shotsDir)) {
    issues.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  } else {
    const allFiles = listDir(shotsDir);
    const shots = allFiles
      .filter(e => e.isFile() && !e.name.startsWith('.'))
      .map(e => e.name)
      .sort();

    if (shots.length === 0) {
      issues.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    }

    if (shots.length > maxShots) {
      issues.push(`dossier cap: screenshots/ has ${formatNum(shots.length)} files (max ${formatNum(maxShots)}): ${shots.join(', ')}`);
    }

    const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        issues.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const shotPath = join(shotsDir, name);
      const size = lstatSync(shotPath).size;
      if (size > maxShotBytes) {
        issues.push(`dossier cap: screenshots/${name} is ${formatNum(size)} bytes (max ${formatNum(maxShotBytes)})`);
      }

      // Verify PNG or JPEG magic bytes
      const fd = openSync(shotPath, 'r');
      try {
        const head = Buffer.alloc(8);
        readSync(fd, head, 0, 8, 0);
        const isPng = head.slice(0, 8).equals(Buffer.from(PNG_MAGIC));
        const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
        if (!isPng && !isJpeg) {
          issues.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
        }
      } finally {
        closeSync(fd);
      }
    }
  }

  return issues;
}