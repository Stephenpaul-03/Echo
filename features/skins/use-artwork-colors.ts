import { useEffect, useState } from 'react';
import { nowPlaying } from '@/features/now-playing/bridge';

const cache = new Map<string, string[]>();
const empty: string[] = [];

/** The resolved URI identifies which artwork the palette actually belongs to. */
export function useArtworkPalette(artwork: string | null | undefined, holdMissing = false) {
  const [resolved, setResolved] = useState<{ uri: string | null; colors: string[] }>({ uri: null, colors: empty });
  useEffect(() => {
    if (!artwork || !nowPlaying?.artworkColors) {
      if (!holdMissing) setResolved({ uri: artwork ?? null, colors: empty });
      return;
    }
    const existing = cache.get(artwork);
    if (existing) { setResolved({ uri: artwork, colors: existing }); return; }
    let active = true;
    void nowPlaying.artworkColors(artwork).then(value => {
      if (cache.size >= 32) cache.delete(cache.keys().next().value!);
      cache.set(artwork, value);
      if (active) setResolved({ uri: artwork, colors: value });
    }).catch(() => { if (active) setResolved({ uri: artwork, colors: empty }); });
    return () => { active = false; };
  }, [artwork, holdMissing]);
  return { colors: resolved.colors, ready: resolved.uri === (artwork ?? null) && (!holdMissing || Boolean(artwork)) };
}
export function useArtworkColors(artwork: string | null | undefined, holdMissing = false) {
  return useArtworkPalette(artwork, holdMissing).colors;
}
