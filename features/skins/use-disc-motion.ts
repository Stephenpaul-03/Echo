import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import type { TrackSnapshot } from '@/features/now-playing/types';
import { reconcileVisualTrack } from '@/features/now-playing/visual-track';
import { discTimings } from './skin-model';

const key = (track: TrackSnapshot | null) => track ? `${track.sessionId}|${track.id}` : null;
export function useDiscMotion(track: TrackSnapshot | null, direction: -1 | 1, distance: number, motion: boolean, tonearm: boolean) {
  const [shown, setShown] = useState(track);
  const last = useRef(track);
  const latest = useRef(track);
  const translating = useRef(false);
  const animation = useRef<Animated.CompositeAnimation | null>(null);
  const generation = useRef(0);
  const translate = useRef(new Animated.Value(0)).current;
  const arm = useRef(new Animated.Value(track ? 0 : 1)).current;
  const display = useCallback((value: TrackSnapshot | null) => {
    last.current = value;
    setShown(value);
  }, []);
  const transition = useCallback(function exchange() {
    if (translating.current) return;
    if (key(last.current) === key(latest.current)) { display(latest.current); return; }
    if (!last.current || !latest.current || !motion || distance <= 0) {
      display(latest.current); translate.setValue(0); arm.setValue(latest.current ? 0 : 1); return;
    }
    translating.current = true;
    const token = ++generation.current;
    const timing = (value: Animated.Value, toValue: number, duration: number) =>
      Animated.timing(value, { toValue, duration, easing: Easing.inOut(Easing.cubic), useNativeDriver: true });
    const out = Animated.sequence([timing(arm, 1, tonearm ? discTimings.lift : 0), timing(translate, direction * distance, discTimings.exit)]);
    animation.current = out;
    out.start(({ finished }) => {
      if (!finished || token !== generation.current) return;
      display(latest.current);
      const enter = Animated.sequence([timing(translate, 0, discTimings.enter), timing(arm, latest.current ? 0 : 1, tonearm ? discTimings.settle : 0)]);
      animation.current = enter;
      enter.start(({ finished: settled }) => {
        if (!settled || token !== generation.current) return;
        translating.current = false;
        animation.current = null;
        // Coalesce rapid skips: the most recent actual track always wins.
        exchange();
      });
    });
  }, [arm, direction, distance, display, motion, tonearm, translate]);

  useEffect(() => {
    const previous = latest.current;
    // Use only known matching artwork from the same session; never wait for decoding to switch tracks.
    const reconciled = track ? reconcileVisualTrack(track, previous).next : null;
    latest.current = reconciled;
    if (!reconciled) {
      generation.current++; animation.current?.stop(); translating.current = false;
      display(null); translate.setValue(0); arm.setValue(1);
    } else if (key(reconciled) === key(last.current)) display(reconciled);
    else transition();
  }, [track, transition, display, translate, arm]);

  useEffect(() => () => {
    generation.current++; animation.current?.stop(); translating.current = false;
  }, []);
  useEffect(() => {
    if (!motion) {
      generation.current++; animation.current?.stop(); translating.current = false;
      display(latest.current); translate.setValue(0); arm.setValue(latest.current ? 0 : 1);
    }
  }, [motion, arm, translate, display]);
  return { shown, translate, arm };
}

export function useDiscSpin(playing: boolean, motion: boolean, period = 5200) {
  const rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let active = playing && motion;
    let animation: Animated.CompositeAnimation | null = null;
    const cycle = (value: number) => {
      if (!active) return;
      const start = Math.max(0, Math.min(.999, value));
      animation = Animated.timing(rotation, { toValue: 1, duration: (1 - start) * period, easing: Easing.linear, useNativeDriver: true, isInteraction: false });
      animation.start(({ finished }) => {
        if (finished && active) { rotation.setValue(0); cycle(0); }
      });
    };
    rotation.stopAnimation(cycle);
    return () => { active = false; animation?.stop(); rotation.stopAnimation(); };
  }, [playing, motion, period, rotation]);
  return rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
}
