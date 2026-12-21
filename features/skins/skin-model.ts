import type { TrackSnapshot } from '../now-playing/types';

export const skins = [
  { id: 'vinyl', label: 'Vinyl', icon: 'record-circle-outline' },
  { id: 'dot-matrix', label: 'Dot Matrix', icon: 'dots-grid' },
] as const;
export type SkinId = typeof skins[number]['id'];
export const isSkinId = (value: unknown): value is SkinId => skins.some(skin => skin.id === value);

export const discTimings = { lift: 220, exit: 280, enter: 320, settle: 240 } as const;
export const discDuration = Object.values(discTimings).reduce((sum, duration) => sum + duration, 0);

/** Ignore progress, artwork and duration updates to the same recording. */
export function sameVisualTrack(a: TrackSnapshot | null, b: TrackSnapshot | null): boolean {
  if (!a || !b) return a === b;
  if (a.sessionId !== b.sessionId) return false;
  if (a.queueItemId != null && b.queueItemId != null && a.queueItemId !== b.queueItemId) return false;
  if (a.id === b.id) return true;
  const normalized = (value: string) => value.trim().toLowerCase();
  return normalized(a.title) === normalized(b.title) &&
    (!a.artist || !b.artist || normalized(a.artist) === normalized(b.artist));
}

export function mixColor(from: string, to: string, amount: number): string {
  const rgb = (value: string) => /^#[a-f\d]{6}$/i.test(value) ? Number.parseInt(value.slice(1), 16) : 0x555555;
  const a = rgb(from), b = rgb(to), ratio = Math.min(1, Math.max(0, amount));
  const channel = (shift: number) => Math.round(((a >> shift) & 255) * (1 - ratio) + ((b >> shift) & 255) * ratio).toString(16).padStart(2, '0');
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}

export function discColors(colors: readonly string[], light: boolean, trueBlack = false): [string, string, string] {
  const [major = '#767c8b', secondary = major, third = secondary] = colors;
  const base = light ? '#f5f4f0' : trueBlack ? '#000000' : '#141317';
  return [mixColor(major, base, light ? .68 : .62), mixColor(secondary, base, .78), mixColor(third, base, !light && trueBlack ? 1 : .94)];
}
function luminance(hex: string) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
}
export function contrast(a: string, b: string) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
export function matrixColors(colors: readonly string[], dark: boolean, trueBlack = false) {
  const background = dark ? (trueBlack ? '#000000' : '#191a1c') : '#f1f0ec';
  const major = /^#[a-f\d]{6}$/i.test(colors[0] ?? '') ? colors[0] : dark ? '#c5c8c6' : '#424644';
  const end = dark ? '#ffffff' : '#000000';
  let foreground = major;
  for (let step = 1; contrast(foreground, background) < 4.5 && step <= 20; step++) {
    foreground = mixColor(major, end, step / 20);
  }
  const button = foreground;
  return { background, foreground, button, buttonText: contrast(button, '#000000') >= contrast(button, '#ffffff') ? '#000000' : '#ffffff',
    muted: dark ? '#b9b9b9' : '#555555', faint: mixColor(background, foreground, .16) };
}

/** Move lit dots towards their target without jumping entire columns. */
export function stepMatrixLevels(current: number[], target: number[], maxStep = 2): number[] {
  let changed = false;
  const next = current.map((value, index) => {
    const desired = target[index] ?? 0;
    const moved = value + Math.sign(desired - value) * Math.min(Math.abs(desired - value), maxStep);
    if (moved !== value) changed = true;
    return moved;
  });
  return changed ? next : current;
}
