import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons as Icon } from "@expo/vector-icons";
import { SegmentedButtons, Switch, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DesignText as Text } from "@/components/DesignText";
import { ActionRow } from "@/components/ActionRow";
import { SheetCard } from "@/components/SheetCard";
import { SettingsCardEntranceProvider } from "@/components/animations/SettingsCardEntrance";
import { useThemeMode } from "@/hooks/use-theme-mode";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useInterfacePreferences } from "@/hooks/use-interface-preferences";
import { useTabletLayout } from "@/hooks/use-tablet-layout";
import { skins } from "@/features/skins/skin-model";
import { useSkinPreference } from "@/features/skins/use-skin-preference";
import { AboutModal, InformationModal, information, supportDestinations, type InformationDestination } from "./SettingsInformation";
import { SettingsModal } from "./SettingsModal";

const groupedCard = { marginHorizontal: 0, marginBottom: 0 };

export function SettingsScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { skin, selectSkin } = useSkinPreference();
  const [panel, setPanel] = React.useState<"appearance" | "about" | "view" | null>(null);
  const [destination, setDestination] = React.useState<InformationDestination | null>(null);
  return <View style={{ flex: 1, backgroundColor: theme.colors.background, paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }}>
    <View style={{ paddingHorizontal: 16, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 12 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => navigation.goBack()} style={({ pressed }) => ({ padding: 12, borderRadius: 24, opacity: pressed ? .6 : 1 })}><Icon name="arrow-left" size={24} color={theme.colors.onSurface} /></Pressable>
      <Text variant="headlineSmall" accessibilityRole="header" style={{ fontWeight: "800" }}>Settings</Text>
    </View>
    <ScrollView style={{ flex: 1, width: "100%", maxWidth: 900, alignSelf: "center" }} contentContainerStyle={{ padding: 20, gap: 22, paddingBottom: insets.bottom + 32 }}>
      <SettingsCardEntranceProvider>
        <SheetCard sectionLabel="Preferences" theme={theme} style={groupedCard}>
          <ActionRow label="View" description={skins.find(item => item.id === skin)?.label ?? "Vinyl"} icon="record-circle-outline" theme={theme} onPress={() => setPanel("view")} />
          <ActionRow label="Appearance" description="Theme, motion and layout" icon="palette-outline" theme={theme} onPress={() => setPanel("appearance")} />
        </SheetCard>
        <SheetCard sectionLabel="Support" theme={theme} style={groupedCard}>
          {supportDestinations.map(item => <ActionRow key={item} {...information[item]} theme={theme} onPress={() => setDestination(item)} />)}
        </SheetCard>
        <SheetCard sectionLabel="Others" theme={theme} style={groupedCard}>
          <ActionRow label="About" description="Version information, credits, and policies" icon="information-outline" theme={theme} onPress={() => setPanel("about")} />
        </SheetCard>
      </SettingsCardEntranceProvider>
    </ScrollView>
    <SettingsModal visible={panel === "view"} title="View" onDismiss={() => setPanel(null)}>
      <SheetCard theme={theme} style={groupedCard}>
        {skins.map(item => <ActionRow key={item.id} label={item.label} description={item.id === "vinyl" ? "Turntable" : "Audio frequency display"} icon={item.icon} theme={theme} showChevron={false}
          rightElement={skin === item.id ? <Icon name="check-circle" size={22} color={theme.colors.primary} /> : undefined}
          onPress={() => { selectSkin(item.id); setPanel(null); }} />)}
      </SheetCard>
    </SettingsModal>
    <SettingsModal visible={panel === "appearance"} title="Appearance" onDismiss={() => setPanel(null)}><AppearanceSettings /></SettingsModal>
    <AboutModal visible={panel === "about"} onDismiss={() => setPanel(null)} dismissable={destination === null} onOpen={setDestination} />
    <InformationModal destination={destination} onDismiss={() => setDestination(null)} />
  </View>;
}

function AppearanceSettings() {
  const theme = useTheme();
  const mode = useThemeMode();
  const { trueBlack, setTrueBlack } = useAppTheme();
  const { preferences, update } = useInterfacePreferences();
  const tablet = useTabletLayout();
  const activeMode = mode.isFollowingSystem ? "system" : mode.mode;
  return <>
    <SheetCard sectionLabel="Main theme" theme={theme} style={{ ...groupedCard, padding: 12 }}>
      <SegmentedButtons value={activeMode} onValueChange={value => value === "system" ? mode.resetToSystem() : mode.setMode(value as "light" | "dark")} buttons={[
        { value: "light", label: "Light", icon: "weather-sunny" }, { value: "dark", label: "Dark", icon: "weather-night" }, { value: "system", label: "System" },
      ]} />
    </SheetCard>
    <SheetCard theme={theme} style={groupedCard}>
      <ActionRow label="AMOLED Dark Mode" description="Use true black in dark mode" icon="theme-light-dark" theme={theme} showChevron={false} onPress={() => setTrueBlack(!trueBlack)}
        rightElement={<Switch accessibilityLabel="AMOLED Dark Mode" value={trueBlack} onValueChange={setTrueBlack} />} />
    </SheetCard>
    <SheetCard theme={theme} style={groupedCard}>
      <ActionRow label="Animations" description="Motion throughout the app" icon="gesture-tap" theme={theme} showChevron={false} onPress={() => update({ animationsEnabled: !preferences.animationsEnabled })}
        rightElement={<Switch accessibilityLabel="Animations" value={preferences.animationsEnabled} onValueChange={animationsEnabled => update({ animationsEnabled })} />} />
    </SheetCard>
    {tablet ? <SheetCard sectionLabel="Tablet" theme={theme} style={{ ...groupedCard, padding: 12, gap: 10 }}>
      <Text>Settings button position</Text>
      <SegmentedButtons value={preferences.tabletNavigationSide} onValueChange={value => update({ tabletNavigationSide: value as "left" | "right" })} buttons={[{ value: "left", label: "Left" }, { value: "right", label: "Right" }]} />
    </SheetCard> : null}
  </>;
}
