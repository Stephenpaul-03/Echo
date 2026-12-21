import React, { useEffect, useState } from 'react';
import { AppState, View } from 'react-native';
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
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => setAppActive(state === 'active'));
    return () => subscription.remove();
  }, []);
  const active = appActive && focused;
  const insets = useSafeAreaInsets();
  const motion = useMotionEnabled();
  const { skin } = useSkinPreference();
  const tablet = useTabletLayout();
  const { preferences } = useInterfacePreferences();
  const { track, status, error, refresh, requestPermission, control } = useNowPlaying();
  const foreground = !theme.dark ? '#24262a' : '#f8f6f3';
  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: tablet && preferences.tabletNavigationSide === 'left' ? 'flex-start' : 'flex-end', paddingTop: insets.top, paddingHorizontal: 8 }}>
      <IconButton icon="cog-outline" iconColor={foreground} accessibilityLabel="Open settings" onPress={() => navigation.navigate('Settings')} />
    </View>
  );
  const feedback = status === 'permission' ? (
    <Button mode="outlined" textColor={foreground} style={{ borderColor: foreground }} icon="bell-outline" onPress={() => void requestPermission()}>Grant notification access</Button>
  ) : status === 'loading' ? <ActivityIndicator color={foreground} /> : status === 'disconnected' ? (
    <Button textColor={foreground} onPress={() => void refresh()}>Reconnect media session</Button>
  ) : status === 'unsupported' ? <Text style={{ color: foreground, fontSize: 12 }}>Android development build required for media access.</Text> : error ? <Text style={{ color: foreground, fontSize: 12 }}>{error}</Text> : null;
  const current = status === 'ready' ? track : null;
  return skin === 'dot-matrix' ? <DotMatrixSkin track={current} active={active} control={control} header={header} feedback={feedback} /> :
    <VinylSkin track={current} active={active} motion={motion} control={control} header={header} feedback={feedback} />;
}
