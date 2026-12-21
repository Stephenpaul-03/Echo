import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image } from "expo-image";
import { ActivityIndicator, Button, Icon, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppBar } from "@/components/layout/AppBar";
import { DesignText as Text } from "@/components/DesignText";
import { EmptyState } from "@/components/EmptyStates";
import { useNowPlaying } from "@/features/now-playing/use-now-playing";
import { useVisualTrack } from "@/features/now-playing/use-visual-track";
import type { RootParamList } from "@/navigation/types";

// Temporary native integration screen. The skin design is deliberately deferred.
export function MainScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootParamList>>();
  const insets = useSafeAreaInsets();
  const { track, status, error, refresh, requestPermission } = useNowPlaying();
  const visible = useVisualTrack(track);
  const [failedArtwork, setFailedArtwork] = React.useState<string | null>(null);
  const artwork = visible?.artwork;
  React.useEffect(() => { setFailedArtwork(null); }, [artwork]);
  const showTrack = status === "ready" && visible;
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background, paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }]}>
      <AppBar title="Echo Reborn" onSettingsPress={() => navigation.navigate("Settings")} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        {showTrack ? (
          <>
            <View style={[styles.artwork, { backgroundColor: theme.colors.surfaceVariant }]}>
              {artwork && artwork !== failedArtwork
                ? <Image source={{ uri: artwork }} style={StyleSheet.absoluteFill} contentFit="contain" cachePolicy="memory-disk" onError={() => setFailedArtwork(artwork)} accessibilityLabel="Album artwork" />
                : visible.artworkPending
                  ? <ActivityIndicator />
                  : <Icon source="music-note" size={72} color={theme.colors.onSurfaceVariant} />}
            </View>
            <Text variant="headlineSmall" style={styles.center}>{visible.title}</Text>
            <Text variant="bodyLarge" style={styles.center}>{visible.artist}</Text>
            {visible.album ? <Text variant="bodyMedium" style={styles.center}>{visible.album}</Text> : null}
            <Text variant="labelMedium" style={styles.center}>{visible.source} · {track?.playing ? "Playing" : "Paused"}</Text>
          </>
        ) : status === "permission" ? (
          <>
            <EmptyState icon="bell-outline" title="Notification access required" subtitle="Allow Echo Reborn to read Android media sessions and display album artwork." />
            <Button mode="contained" onPress={() => void requestPermission()}>Open notification access</Button>
          </>
        ) : status === "loading" || (status === "ready" && !visible) ? (
          <ActivityIndicator accessibilityLabel="Connecting to media sessions" />
        ) : (
          <EmptyState icon="music-note-off-outline"
            title={status === "unsupported" ? "Android media access required" : status === "disconnected" ? "Media connection unavailable" : "Nothing playing"}
            subtitle={status === "unsupported" ? "Use an Android development build to access media sessions." : "Start playback in a compatible music app."} />
        )}
        {error ? <Text style={{ color: theme.colors.error, textAlign: "center" }}>{error}</Text> : null}
        {status !== "unsupported" ? <Button mode="text" onPress={() => void refresh()}>Refresh</Button> : null}
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24, gap: 12 },
  artwork: { width: "100%", maxWidth: 320, aspectRatio: 1, alignItems: "center", justifyContent: "center", overflow: "hidden", borderRadius: 16 },
  center: { textAlign: "center" },
});
