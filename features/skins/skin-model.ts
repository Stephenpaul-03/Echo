export const skins = [
  { id: 'vinyl', label: 'Vinyl', icon: 'record-circle-outline' },
  { id: 'compact-disc', label: 'Compact Disc', icon: 'disc' },
  { id: 'dot-matrix', label: 'Dot Matrix', icon: 'dots-grid' },
] as const;
export type SkinId = typeof skins[number]['id'];
export const isSkinId = (value: unknown): value is SkinId => skins.some(skin => skin.id === value);

export const discTimings = { lift: 110, exit: 165, enter: 190, settle: 110 } as const;
export const discDuration = Object.values(discTimings).reduce((sum, duration) => sum + duration, 0);

export function mixColor(from: string, to: string, amount: number): string {
  const rgb = (value: string) => /^#[a-f\d]{6}$/i.test(value) ? Number.parseInt(value.slice(1), 16) : 0x555555;
  const a = rgb(from), b = rgb(to), ratio = Math.min(1, Math.max(0, amount));
  const channel = (shift: number) => Math.round(((a >> shift) & 255) * (1 - ratio) + ((b >> shift) & 255) * ratio).toString(16).padStart(2, '0');
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}

export function discColors(colors: readonly string[], light: boolean): [string, string, string] {
  const [major = '#767c8b', secondary = major, third = secondary] = colors;
  return light
    ? [mixColor(major, '#f5f4f0', .73), mixColor(secondary, '#f5f4f0', .88), mixColor(third, '#f5f4f0', .96)]
    : [mixColor(major, '#141317', .43), mixColor(secondary, '#141317', .70), mixColor(third, '#141317', .91)];
}
