import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, PermissionsAndroid, Platform } from 'react-native';
import { nowPlaying } from '@/features/now-playing/bridge';

export const BAND_COUNT = 22;
const zeros = () => Array<number>(BAND_COUNT).fill(0);
type Status = 'idle' | 'permission' | 'ready' | 'unavailable';
export function useAudioSpectrum(enabled: boolean, playing: boolean) {
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState<Status>('idle');
  const [bands, setBands] = useState(zeros);
  useEffect(() => {
    const listener = AppState.addEventListener('change', value => setAppActive(value === 'active'));
    return () => listener.remove();
  }, []);
  const request = useCallback(async () => {
    if (Platform.OS !== 'android') return;
    const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO, {
      title: 'Audio visualizer', message: 'Android requires audio permission to show the frequency spectrum of the device output. Echo does not record or store audio.',
      buttonPositive: 'Continue', buttonNegative: 'Not now',
    });
    if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) await Linking.openSettings().catch(() => {});
    setRevision(value => value + 1);
  }, []);
  useEffect(() => {
    setBands(zeros());
    if (!enabled || !appActive) { setStatus('idle'); return; }
    const native = nowPlaying;
    if (!native?.startSpectrum || !native?.stopSpectrum) { setStatus('unavailable'); return; }
    let cancelled = false;
    let listener: { remove: () => void } | undefined;
    const start = async () => {
      try {
        const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
        if (cancelled) return;
        if (!granted) { setStatus('permission'); return; }
        setStatus('ready');
        if (!playing) return;
        listener = native.addListener('onSpectrum', ({ bands: frame }) => {
          if (cancelled || frame.length !== BAND_COUNT) return;
          setBands(previous => frame.map((value, i) => {
            const safe = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
            return safe > previous[i] ? safe : previous[i] * .55 + safe * .45;
          }));
        });
        const started = await native.startSpectrum();
        if (!cancelled && !started) { listener.remove(); listener = undefined; setStatus('unavailable'); }
      } catch { if (!cancelled) setStatus('unavailable'); }
    };
    void start();
    return () => {
      cancelled = true;
      listener?.remove();
      void native.stopSpectrum().catch(() => {});
    };
  }, [enabled, playing, appActive, revision]);
  return { bands, status, request, retry: () => setRevision(value => value + 1) };
}
