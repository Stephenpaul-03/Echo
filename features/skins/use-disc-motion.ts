import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import type { TrackSnapshot } from '@/features/now-playing/types';
import { reconcileVisualTrack } from '@/features/now-playing/visual-track';
import { discTimings, sameVisualTrack } from './skin-model';

const resting = (track: TrackSnapshot | null) => track?.playing ? 0 : 1;
const timing = (value: Animated.Value, toValue: number, duration: number) =>
  Animated.timing(value, { toValue, duration, easing: Easing.inOut(Easing.cubic), useNativeDriver: true, isInteraction: false });

export function useDiscMotion(track: TrackSnapshot | null, distance: number, motion: boolean) {
  const [shown, setShown] = useState(track);
  const [recordVersion, setRecordVersion] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'exit' | 'enter'>('idle');
  const last = useRef(track);
  const latest = useRef(track);
  const phaseRef = useRef(phase);
  const animation = useRef<Animated.CompositeAnimation | null>(null);
  const token = useRef(0);
  const translate = useRef(new Animated.Value(0)).current;
  const armRest = useRef(resting(track));
  const dragging = useRef(false);
  const arm = useRef(new Animated.Value(resting(track))).current;
  const display = useCallback((value: TrackSnapshot | null) => {
    if (!sameVisualTrack(last.current, value)) setRecordVersion(v => v + 1);
    last.current = value;
    setShown(value);
  }, []);
  const setStage = useCallback((value: typeof phase) => { phaseRef.current = value; setPhase(value); }, []);
  const reset = useCallback(() => {
    token.current++;
    animation.current?.stop();
    translate.setValue(0);
    display(latest.current);
    armRest.current = resting(latest.current);
    arm.setValue(armRest.current);
    setStage('idle');
  }, [arm, display, setStage, translate]);

  useLayoutEffect(() => {
    latest.current = track ? reconcileVisualTrack(track, latest.current).next : null;
    if (!motion || !latest.current || !last.current || distance <= 0) { reset(); return; }
    if (sameVisualTrack(last.current, latest.current)) {
      display(latest.current);
      if (phaseRef.current === 'idle' && !dragging.current && armRest.current !== resting(latest.current)) {
        armRest.current = resting(latest.current);
        animation.current?.stop();
        animation.current = timing(arm, armRest.current, discTimings.settle);
        animation.current.start();
      }
      return;
    }
    if (phaseRef.current !== 'idle') return;
    animation.current?.stop();
    const generation = ++token.current;
    setStage('exit');
    animation.current = Animated.sequence([timing(arm, 1, discTimings.lift), timing(translate, -distance, discTimings.exit)]);
    animation.current.start(({ finished }) => {
      if (!finished || generation !== token.current) return;
      display(latest.current);
      // The entrance begins only after React mounts the replacement record.
      setStage('enter');
    });
  }, [track, phase, motion, distance, reset, display, arm, translate, setStage]);

  useLayoutEffect(() => {
    if (phase !== 'enter' || !motion || phaseRef.current !== 'enter') return;
    const generation = token.current;
    animation.current = timing(translate, 0, discTimings.enter);
    animation.current.start(({ finished }) => {
      if (!finished || generation !== token.current) return;
      armRest.current = resting(latest.current);
      animation.current = timing(arm, armRest.current, discTimings.settle);
      animation.current.start(({ finished: settled }) => {
        if (settled && generation === token.current) setStage('idle');
      });
    });
  }, [phase, motion, arm, translate, setStage]);
  useEffect(() => () => { token.current++; animation.current?.stop(); }, []);
  return { shown, translate, arm, recordVersion, phase, busy: phase !== 'idle', dragging };
}

export function useDiscSpin(active: boolean, motion: boolean, period = 14500) {
  const rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let running = active && motion;
    let animation: Animated.CompositeAnimation | null = null;
    const cycle = (value: number) => {
      if (!running) return;
      const start = Math.max(0, Math.min(.999, value));
      animation = Animated.timing(rotation, { toValue: 1, duration: (1 - start) * period, easing: Easing.linear, useNativeDriver: true, isInteraction: false });
      animation.start(({ finished }) => {
        if (finished && running) { rotation.setValue(0); cycle(0); }
      });
    };
    rotation.stopAnimation(cycle);
    return () => { running = false; animation?.stop(); rotation.stopAnimation(); };
  }, [active, motion, period, rotation]);
  return rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
}
