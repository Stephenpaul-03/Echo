import { sageTheme } from "./sage";
import { buildPaperTheme, type ThemeMode } from "@/theme/buildPaperTheme";
import {
  DarkTheme,
  DefaultTheme,
  type Theme as NavigationTheme,
} from "@react-navigation/native";

export function getPaperTheme({
  mode,
  trueBlack = false,
}: {
  mode: ThemeMode;
  trueBlack?: boolean;
}) {
  return sageTheme(buildPaperTheme({ mode, trueBlack }), trueBlack);
}

export function getNavigationTheme(
  paperTheme: ReturnType<typeof getPaperTheme>,
): NavigationTheme {
  const { colors } = paperTheme;
  const base = paperTheme.dark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.elevation.level2,
      text: colors.onSurface,
      border: colors.outlineVariant,
      notification: colors.error,
    },
  };
}
