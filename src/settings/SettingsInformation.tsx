import React from "react";
import { Image, Linking, View } from "react-native";
import { Button, useTheme } from "react-native-paper";
import { ActionRow } from "@/components/ActionRow";
import { DesignText as Text } from "@/components/DesignText";
import { toast } from "@/components/toast/ToastProvider";
import { SheetCard } from "@/components/SheetCard";
import { appIdentity } from "@/src/config/app";
import appConfig from "../../app.json";
import { SettingsModal } from "./SettingsModal";

export const information = {
  app: { label: "About App", icon: "cellphone-information", description: `More details about ${appIdentity.name}` },
  developer: { label: "About Developer", icon: "account-hard-hat-outline", description: "More details about the developer" },
  privacy: { label: "Privacy Policy", icon: "shield-check-outline", description: "How your data is handled" },
  licenses: { label: "Open Source Licenses", icon: "file-document-outline", description: "Third-party acknowledgements" },
  support: { label: "Support Development", icon: "heart-outline", description: "Help fund future updates" },
  issue: { label: "Report an Issue", icon: "message-alert-outline", description: `Help improve ${appIdentity.name}` },
  feature: { label: "Suggest a Feature", icon: "lightbulb-outline", description: "Share an idea for a future update" },
} as const;

export type InformationDestination = keyof typeof information;
export const supportDestinations = ["support", "issue", "feature"] as const;
const aboutSections = [
  { label: "Info", destinations: ["app", "developer"] },
  { label: "Legal", destinations: ["privacy", "licenses"] },
] as const;
const groupedCard = { marginHorizontal: 0, marginBottom: 0 };

export function AboutModal({ visible, onDismiss, dismissable, onOpen }: {
  visible: boolean;
  onDismiss: () => void;
  dismissable: boolean;
  onOpen: (destination: InformationDestination) => void;
}) {
  const theme = useTheme();
  return (
    <SettingsModal visible={visible} title="About" onDismiss={onDismiss} dismissable={dismissable}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16, padding: 8 }}>
        <Image source={require("../../assets/images/icon.png")} style={{ width: 66, height: 66, borderRadius: 18 }} />
        <View style={{ flex: 1, gap: 4 }}><Text variant="titleLarge">{appIdentity.name}</Text><Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>An independent now-playing display for Android.</Text></View>
      </View>
      {aboutSections.map(section => (
        <SheetCard key={section.label} sectionLabel={section.label} theme={theme} style={groupedCard}>
          {section.destinations.map(destination => {
            const { label, description, icon } = information[destination];
            return <ActionRow key={destination} label={label} description={description} icon={icon} theme={theme} onPress={() => onOpen(destination)} />;
          })}
        </SheetCard>
      ))}
      <SheetCard sectionLabel="Version" theme={theme} style={groupedCard}>
        <ActionRow icon="information-outline" label="Version" description="Installed app build" theme={theme} showChevron={false}
          rightElement={<Text style={{ color: theme.colors.onSurfaceVariant }}>{appConfig.expo.version}</Text>} />
      </SheetCard>
    </SettingsModal>
  );
}

const repo = "https://github.com/Stephenpaul-03/Echo-Reborn";
type Content = { intro?: string; sections?: { title: string; body: string }[]; actions?: { label: string; icon: string; url: string }[] };
const content: Record<InformationDestination, Content> = {
  app: {
    intro: "Echo turns your device into a dedicated now-playing display, with skins that respond to your music.",
    sections: [{ title: "Your music, your player", body: "Echo reads compatible Android media sessions and sends playback controls back to the source app. It does not replace your music player or require Poweramp." }, { title: "Skins", body: "Choose Vinyl or Dot Matrix in Settings. Vinyl uses your album artwork; Dot Matrix can display live audio frequency levels with permission." }],
    actions: [{ label: "View project", icon: "github", url: repo }],
  },
  developer: {
    actions: [{ label: "GitHub", icon: "github", url: "https://github.com/Stephenpaul-03" }, { label: "LinkedIn", icon: "linkedin", url: "https://www.linkedin.com/in/stephen-paul-i/" }, { label: "Email", icon: "email-outline", url: "mailto:stephenpaul4040@gmail.com" }],
  },
  privacy: {
    sections: [{ title: "Local data", body: "Your selected skin and appearance preferences are stored on your device. Artwork may be cached locally for display." }, { title: "Notification access", body: "Echo uses Android notification access to discover active media sessions and display available song details and artwork. You can revoke access in Android Settings." }, { title: "Audio visualization", body: "The visualizer optionally requests audio permission to measure frequency levels from the device audio output. Echo does not save audio recordings." }, { title: "Sharing", body: "Echo does not require an account or send your listening information to a server. External links open separate services under their own policies." }],
  },
  licenses: {
    sections: [{ title: "Open source", body: "Echo Reborn is licensed under GPL-3.0. The app uses React Native, Expo, React Native Paper, and other open-source dependencies." }, { title: "Typography", body: "Figtree and Bebas Neue are included under their respective open font licenses. Echo Matrix is an original typeface included under the project license." }],
    actions: [{ label: "View license", icon: "file-document-outline", url: repo + "/blob/main/LICENSE" }, { label: "Third-party notices", icon: "open-in-new", url: repo + "/blob/main/THIRD_PARTY_NOTICES.md" }],
  },
  support: { intro: "Support future updates by starring the project, reporting bugs, or sharing feedback.", actions: [{ label: "Star the project", icon: "star-outline", url: repo }] },
  issue: { sections: [{ title: "Report a bug", body: "Include your app version, device, music player, and steps to reproduce the issue." }, { title: "Public issue tracker", body: "Avoid including private information, notification contents, or personal logs." }], actions: [{ label: "Open bug report", icon: "bug-outline", url: repo + "/issues/new?title=Bug%3A%20" }, { label: "View open issues", icon: "format-list-bulleted", url: repo + "/issues" }] },
  feature: { intro: "Tell us what you would like Echo to do and why it would improve the experience.", actions: [{ label: "Suggest a feature", icon: "lightbulb-outline", url: repo + "/issues/new?title=Feature%20request%3A%20" }] },
};

export function InformationModal({ destination, onDismiss }: { destination: InformationDestination | null; onDismiss: () => void }) {
  const theme = useTheme();
  const item = destination ? information[destination] : null;
  const data = destination ? content[destination] : null;
  return <SettingsModal visible={item !== null} title={item?.label ?? ""} onDismiss={onDismiss} zIndex={1200}>
    {data && destination ? <React.Fragment key={destination}>
      {destination === "developer" ? <SheetCard theme={theme} style={{ ...groupedCard, padding: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View style={{ width: 64, height: 64, borderRadius: 22, backgroundColor: theme.colors.primaryContainer, alignItems: "center", justifyContent: "center" }}><Text variant="titleLarge">SP</Text></View>
          <View><Text variant="titleLarge">Stephen Paul</Text><Text variant="bodyMedium">Software Engineer</Text></View>
        </View>
      </SheetCard> : null}
      {data.intro ? <SheetCard theme={theme} style={{ ...groupedCard, padding: 16 }}><Text variant="bodyMedium">{data.intro}</Text></SheetCard> : null}
      {data.sections?.map(section => <SheetCard key={section.title} sectionLabel={section.title} theme={theme} style={{ ...groupedCard, padding: 16 }}><Text variant="bodyMedium">{section.body}</Text></SheetCard>)}
      {data.actions?.map(action => <Button key={action.label} mode="outlined" icon={action.icon} onPress={() => void Linking.openURL(action.url).catch(() => toast.error("Could not open link"))}>{action.label}</Button>)}
    </React.Fragment> : null}
  </SettingsModal>;
}
