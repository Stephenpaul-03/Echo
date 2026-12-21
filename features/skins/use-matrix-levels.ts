import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { TrackSnapshot } from '@/features/now-playing/types';
import { sameVisualTrack, stepMatrixLevels } from './skin-model';
import { BAND_COUNT } from './use-audio-spectrum';

const empty = () => Array<number>(BAND_COUNT).fill(0);

/** Discrete rows move by at most two dots per tick. On a track change, drain
 * the old spectrum before allowing the next spectrum to build from the bottom. */
export function useMatrixLevels(bands: number[], track: TrackSnapshot | null, rows: number, active: boolean, motion: boolean) {
  const [levels, setLevels] = useState(empty);
  const visible = useRef(levels);
  const input = useRef(bands);
  const previous = useRef(track);
  const playing = useRef(Boolean(track?.playing) && active);
  const draining = useRef(false);
  const rowCount = useRef(rows);
  useLayoutEffect(() => {
    input.current = bands;
    const playingNow = Boolean(track?.playing) && active;
    if (!sameVisualTrack(previous.current, track) || (playing.current && !playingNow)) draining.current = true;
    previous.current = track;
    playing.current = playingNow;
    if (rowCount.current !== rows) {
      const before = rowCount.current;
      visible.current = visible.current.map(level => before ? Math.min(rows, Math.round(level * rows / before)) : 0);
      rowCount.current = rows;
      setLevels(visible.current);
    }
  }, [bands, track, rows, active]);
  useEffect(() => {
    const tick = () => {
      const target = playing.current && !draining.current
        ? input.current.map(value => Math.max(0, Math.min(rowCount.current, Math.round(value * rowCount.current))))
        : empty();
      const next = stepMatrixLevels(visible.current, target, motion ? 2 : Math.max(1, rowCount.current));
      if (next !== visible.current) {
        visible.current = next;
        setLevels(next);
      }
      if (draining.current && next.every(level => level === 0)) draining.current = false;
    };
    tick();
    const interval = setInterval(tick, 34);
    return () => clearInterval(interval);
  }, [motion]);
  return levels;
}
