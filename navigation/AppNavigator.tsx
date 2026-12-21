import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AppState, Platform } from "react-native";
import { nowPlaying } from "@/features/now-playing/bridge";
import { useTheme } from "react-native-paper";
import { useMotionEnabled } from "@/components/animations/Motion";
import { MainScreen } from "@/src/screens/MainScreen";
import { SettingsScreen } from "@/src/settings/SettingsScreen";
import type { RootParamList } from "./types";
const Stack = createNativeStackNavigator<RootParamList>();
export function AppNavigator() {
  const theme = useTheme();
  const motion = useMotionEnabled();
  const applyWindow = React.useCallback((immersive: boolean) => {
    if (Platform.OS === "android") void nowPlaying?.setImmersiveMode?.(immersive, !theme.dark).catch(() => {});
  }, [theme.dark]);
  const current = React.useRef(true);
  React.useEffect(() => {
    applyWindow(current.current);
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") applyWindow(current.current);
    });
    return () => subscription.remove();
  }, [applyWindow]);
  const listeners = (immersive: boolean) => ({
    focus: () => { current.current = immersive; applyWindow(immersive); },
    transitionEnd: () => { if (current.current === immersive) applyWindow(immersive); },
  });
  return <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background }, animation: motion ? "slide_from_right" : "none" }}>
    <Stack.Screen name="Main" component={MainScreen} listeners={listeners(true)} />
    <Stack.Screen name="Settings" component={SettingsScreen} listeners={listeners(false)} />
  </Stack.Navigator>;
}
