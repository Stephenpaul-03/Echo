import React, { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ActivityIndicator, Button, IconButton, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMotionEnabled } from '@/components/animations/Motion';
import { useNowPlaying } from '@/features/now-playing/use-now-playing';
import { VinylSkin } from '@/features/skins/components/vinyl-skin';
import { DotMatrixSkin } from '@/features/skins/components/dot-matrix-skin';
import { useSkinPreference } from '@/features/skins/use-skin-preference';
import { useTabletLayout } from '@/hooks/use-tablet-layout';
import { useInterfacePreferences } from '@/hooks/use-interface-preferences';
import type { RootParamList } from '@/navigation/types';

export function MainScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootParamList>>();
  const focused = useIsFocused();
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const [headerVisible, setHeaderVisible] = useState(false);
  const hideHeader = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touch = useRef<{ x: number; y: number; at: number } | null>(null);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => setAppActive(state === 'active'));
    return () => subscription.remove();
  }, []);
  const active = appActive && focused;
  useEffect(() => {
    if (!active) {
      if (hideHeader.current) clearTimeout(hideHeader.current);
      setHeaderVisible(false);
    }
    return () => { if (hideHeader.current) clearTimeout(hideHeader.current); };
  }, [active]);
  const revealHeader = () => {
    if (!active) return;
    setHeaderVisible(true);
    if (hideHeader.current) clearTimeout(hideHeader.current);
    hideHeader.current = setTimeout(() => setHeaderVisible(false), 3300);
  };
  const insets = useSafeAreaInsets();
  const motion = useMotionEnabled();
  const { skin } = useSkinPreference();
  const tablet = useTabletLayout();
  const { preferences } = useInterfacePreferences();
  const { track, status, error, refresh, requestPermission, control } = useNowPlaying();
  const foreground = !theme.dark ? '#24262a' : '#f8f6f3';
  const left = tablet && preferences.tabletNavigationSide === 'left';
  const feedback = status === 'permission' ? (
    <Button mode="outlined" textColor={foreground} style={{ borderColor: foreground }} icon="bell-outline" onPress={() => void requestPermission()}>Grant notification access</Button>
  ) : status === 'loading' ? <ActivityIndicator color={foreground} /> : status === 'disconnected' ? (
    <Button textColor={foreground} onPress={() => void refresh()}>Reconnect media session</Button>
  ) : status === 'unsupported' ? <Text style={{ color: foreground, fontSize: 12 }}>Android development build required for media access.</Text> : error ? <Text style={{ color: foreground, fontSize: 12 }}>{error}</Text> : null;
  const current = status === 'ready' ? track : null;
  return <View style={{ flex: 1 }}
    onTouchStart={e => { const { pageX, pageY } = e.nativeEvent; touch.current = { x: pageX, y: pageY, at: Date.now() }; }}
    onTouchCancel={() => { touch.current = null; }}
    onTouchEnd={e => {
      const start = touch.current;
      touch.current = null;
      if (start && Date.now() - start.at < 500 && Math.hypot(e.nativeEvent.pageX - start.x, e.nativeEvent.pageY - start.y) < 12) revealHeader();
    }}>
    {skin === 'dot-matrix' ? <DotMatrixSkin track={current} active={active} motion={motion} control={control} feedback={feedback} /> :
      <VinylSkin track={current} active={active} motion={motion} control={control} feedback={feedback} />}
    <View pointerEvents="box-none" style={[styles.header, { top: insets.top + 5, ...(left ? { left: insets.left + 8 } : { right: insets.right + 8 }) }]}>
      {headerVisible ? <IconButton icon="cog-outline" iconColor={foreground} containerColor={theme.colors.surface} accessibilityLabel="Open settings" onPress={() => navigation.navigate('Settings')} /> :
        <Pressable accessibilityRole="button" accessibilityLabel="Reveal settings button" onPress={revealHeader} style={{ width: 48, height: 48 }} />}
    </View>
  </View>;
}
const styles = StyleSheet.create({
  header: { position: 'absolute', zIndex: 20, elevation: 12 },
});
