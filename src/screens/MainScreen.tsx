import React, { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ActivityIndicator, Button, IconButton, Menu, Text, useTheme } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMotionEnabled } from '@/components/animations/Motion';
import { useNowPlaying } from '@/features/now-playing/use-now-playing';
import { DiscSkin } from '@/features/skins/components/disc-skin';
import { DotMatrixSkin } from '@/features/skins/components/dot-matrix-skin';
import { skins } from '@/features/skins/skin-model';
import { useSkinPreference } from '@/features/skins/use-skin-preference';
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
  const { skin, selectSkin, ready } = useSkinPreference();
  const [menu, setMenu] = useState(false);
  const { track, status, error, refresh, requestPermission, control } = useNowPlaying();
  const selected = skins.find(item => item.id === skin)!;
  const light = skin === 'compact-disc' && !theme.dark;
  const foreground = (skin === 'dot-matrix' && !theme.dark) || light ? '#24262a' : '#f8f6f3';
  const mainColor = skin === 'dot-matrix' ? (theme.dark ? '#191a1c' : '#f1f0ec') : light ? '#f5f4f0' : '#141317';
  const header = (
    <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
      <Menu visible={menu} onDismiss={() => setMenu(false)} anchor={
        <Button icon={selected.icon} textColor={foreground} onPress={() => setMenu(true)} disabled={!ready} accessibilityLabel="Choose skin">{selected.label}</Button>
      }>
        {skins.map(item => <Menu.Item key={item.id} leadingIcon={item.icon} title={item.label} trailingIcon={item.id === skin ? 'check' : undefined}
          onPress={() => { selectSkin(item.id); setMenu(false); }} />)}
      </Menu>
      <IconButton icon="cog-outline" iconColor={foreground} accessibilityLabel="Open settings" onPress={() => navigation.navigate('Settings')} />
    </View>
  );
  const feedback = status === 'permission' ? (
    <Button mode="outlined" textColor={foreground} style={{ borderColor: foreground }} icon="bell-outline" onPress={() => void requestPermission()}>Grant notification access</Button>
  ) : status === 'loading' ? <ActivityIndicator color={foreground} /> : status === 'disconnected' ? (
    <Button textColor={foreground} onPress={() => void refresh()}>Reconnect media session</Button>
  ) : status === 'unsupported' ? <Text style={{ color: foreground, fontSize: 12 }}>Android development build required for media access.</Text> : error ? <Text style={{ color: foreground, fontSize: 12 }}>{error}</Text> : null;
  const current = status === 'ready' ? track : null;
  return (
    <View style={{ flex: 1, backgroundColor: mainColor, paddingLeft: insets.left, paddingRight: insets.right, paddingBottom: insets.bottom }}>
      {focused ? <StatusBar style={foreground === '#24262a' ? 'dark' : 'light'} /> : null}
      {skin === 'dot-matrix' ? <DotMatrixSkin track={current} active={active} control={control} header={header} feedback={feedback} /> :
        <DiscSkin key={skin} cd={skin === 'compact-disc'} light={light} track={current} active={active} motion={motion} control={control} header={header} feedback={feedback} />}
    </View>
  );
}
const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
});
