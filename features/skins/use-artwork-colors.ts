import { useEffect, useState } from 'react';
import { nowPlaying } from '@/features/now-playing/bridge';

const cache = new Map<string, string[]>();
export function useArtworkColors(artwork: string | null | undefined, holdMissing = false) {
  const [colors, setColors] = useState<string[]>([]);
  useEffect(() => {
    if (!artwork || !nowPlaying?.artworkColors) { if (!holdMissing) setColors([]); return; }
    const existing = cache.get(artwork);
    if (existing) { setColors(existing); return; }
    let active = true;
    void nowPlaying.artworkColors(artwork).then(value => {
      if (cache.size >= 32) cache.delete(cache.keys().next().value!);
      cache.set(artwork, value);
      if (active) setColors(value);
    }).catch(() => { if (active) setColors([]); });
    return () => { active = false; };
  }, [artwork, holdMissing]);
  return colors;
}
