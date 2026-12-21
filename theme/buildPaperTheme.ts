import color from "color";
import { Appearance } from "react-native";
import type { MD3Theme } from "react-native-paper";
import { MD3DarkTheme, MD3LightTheme } from "react-native-paper";
import { paperFonts } from "./typography";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

/** Stored user preference — "system" is resolved to light/dark at build time. */
export type ThemeMode = "light" | "dark" | "system";

/** Fully resolved mode, after "system" has been mapped to an actual scheme. */
export type ResolvedThemeMode = "light" | "dark";

/** Only accent slots are required per theme. */
export type AccentPalette = {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
};

/** Shared status colors for badges, messages, and controls. */
export type SemanticColors = {
  pending: string;
  success: string;
  failed: string;
};

export type ExtendedMD3Theme = MD3Theme & {
  expressive?: boolean;
  semantic: SemanticColors;
};

// ─────────────────────────────────────────────
// Neutral base surfaces  (CONSTANT across accent themes)
// ─────────────────────────────────────────────

type BaseSurfaces = {
  background: string;
  onBackground: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  inverseSurface: string;
  inverseOnSurface: string;
  shadow: string;
  scrim: string;
  elevationOverlay: string;
};

/**
 * Light — white cards on a cool-neutral page.
 * Separate page, card and control tones keep groups visible without shadows.
 */
const BASE_LIGHT: BaseSurfaces = {
  background: "#F2F2F5",
  onBackground: "#0A0A0B",
  surface: "#FFFFFF",
  onSurface: "#0A0A0B",
  surfaceVariant: "#ECECF0", // chips/input fills — cool light gray, not warm
  onSurfaceVariant: "#4A4A52",
  outline: "#9A9AA8",
  outlineVariant: "#DDDDE2",
  error: "#C0392B",
  onError: "#FFFFFF",
  errorContainer: "#FDECEA",
  onErrorContainer: "#7B1D1D",
  inverseSurface: "#16161A",
  inverseOnSurface: "#F1F3F5",
  shadow: "#000000",
  scrim: "#000000",
  elevationOverlay: "#6E7191",
};

/**
 * Dark — deep charcoal, not black.
 * Comfortable for long reading sessions; darker than before for a moodier,
 * more premium feel, while still remaining clearly distinct from amoled's
 * pure black.
 */
const BASE_DARK: BaseSurfaces = {
  background: "#121214",
  onBackground: "#EDEDED",
  surface: "#242428",
  onSurface: "#EDEDED",
  surfaceVariant: "#303036",
  onSurfaceVariant: "#A1A1A8",
  outline: "#525259",
  outlineVariant: "#3B3B43",
  error: "#F87171",
  onError: "#7F1D1D",
  errorContainer: "#991B1B",
  onErrorContainer: "#FEE2E2",
  inverseSurface: "#F4F4F5",
  inverseOnSurface: "#2A2A2E",
  shadow: "#000000",
  scrim: "#000000",
  elevationOverlay: "#FAFAFA",
};

/**
 * Amoled — true black.
 * Opt-in "true black" switch, only meaningful in dark mode. Battery-friendly
 * on OLED panels. Cards and controls retain distinct dark tones so grouping
 * remains visible against the pure-black page.
 */
const BASE_AMOLED: BaseSurfaces = {
  background: "#000000",
  onBackground: "#F2F2F2",
  surface: "#141416",
  onSurface: "#F2F2F2",
  surfaceVariant: "#222226",
  onSurfaceVariant: "#AAAAB2",
  outline: "#505058",
  outlineVariant: "#303036",
  error: "#F87171",
  onError: "#7F1D1D",
  errorContainer: "#5C1717",
  onErrorContainer: "#FEE2E2",
  inverseSurface: "#F4F4F5",
  inverseOnSurface: "#0D0D0D",
  shadow: "#000000",
  scrim: "#000000",
  elevationOverlay: "#FAFAFA",
};

// ─────────────────────────────────────────────
// Accent palettes  (ONLY these change per theme)
// ─────────────────────────────────────────────

/**
 * Each entry provides light + dark accent slots. Amoled reuses the dark
 * accent slots as-is — only base surfaces change for amoled, not accents.
 *
 * primary   → buttons, FAB, active tabs, focus rings
 * secondary → chips, secondary actions
 * tertiary  → graphs, highlights, badges (optional)
 *
 * Fixed monochrome palette for the app shell.
 */
const MONO: Record<ResolvedThemeMode, AccentPalette> = {
      light: {
        primary: "#0A0A0B",
        onPrimary: "#FFFFFF",
        primaryContainer: "#EBEBED",
        onPrimaryContainer: "#0A0A0B",
        secondary: "#3A3A3F",
        onSecondary: "#FFFFFF",
        secondaryContainer: "#E4E4E8",
        onSecondaryContainer: "#1A1A1F",
        tertiary: "#6B6B72",
        onTertiary: "#FFFFFF",
        tertiaryContainer: "#F0F0F2",
        onTertiaryContainer: "#2A2A2F",
      },
      dark: {
        primary: "#FAFAFA",
        onPrimary: "#0A0A0B",
        primaryContainer: "#2A2A2D",
        onPrimaryContainer: "#FAFAFA",
        secondary: "#C4C4CC",
        onSecondary: "#0A0A0B",
        secondaryContainer: "#232328",
        onSecondaryContainer: "#E4E4E8",
        tertiary: "#909098",
        onTertiary: "#0A0A0B",
        tertiaryContainer: "#1E1E22",
        onTertiaryContainer: "#D0D0D8",
      },
    };

const SEMANTIC_LIGHT: SemanticColors = {
  pending: "#D97706",
  success: "#15803D",
  failed: "#B91C1C",
};

const SEMANTIC_DARK: SemanticColors = {
  pending: "#FCD34D",
  success: "#86EFAC",
  failed: "#FCA5A5",
};

// ─────────────────────────────────────────────
// Elevation overlay builder
// ─────────────────────────────────────────────

/**
 * Dark/amoled: white overlay into dark surface → natural luminous lift.
 * Light mode: cool blue-gray tint overlay → airy depth, not muddy gray.
 */
function buildElevationColors(
  surfaceHex: string,
  overlayHex: string,
): MD3Theme["colors"]["elevation"] {
  const surface = color(surfaceHex);
  const overlay = color(overlayHex);
  return {
    level0: "transparent",
    level1: surface.mix(overlay, 0.05).rgb().string(),
    level2: surface.mix(overlay, 0.08).rgb().string(),
    level3: surface.mix(overlay, 0.11).rgb().string(),
    level4: surface.mix(overlay, 0.12).rgb().string(),
    level5: surface.mix(overlay, 0.14).rgb().string(),
  };
}

// ─────────────────────────────────────────────
// System mode resolution
// ─────────────────────────────────────────────

/**
 * Resolves a stored ThemeMode ("light" | "dark" | "system") to an actual
 * "light" | "dark" scheme, using the OS setting when mode is "system".
 * Falls back to "light" if the OS reports no preference.
 */
export function resolveThemeMode(
  mode: ThemeMode | undefined | null,
): ResolvedThemeMode {
  if (mode === "dark") return "dark";
  if (mode === "light") return "light";
  // "system" (or unset) → ask the OS
  return Appearance.getColorScheme() === "dark" ? "dark" : "light";
}

// ─────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────

export type BuildPaperThemeInput = {
  mode: ThemeMode | undefined | null;
  /**
   * "True black" switch. Only takes effect when the resolved mode is "dark" —
   * ignored in light mode. Swaps the deep-charcoal dark base for pure #000000
   * (amoled) surfaces while keeping the same dark-mode accent colors.
   */
  trueBlack?: boolean;
};

export function buildPaperTheme(input: BuildPaperThemeInput): ExtendedMD3Theme {
  const resolvedMode = resolveThemeMode(input.mode);
  const isDark = resolvedMode === "dark";
  const isAmoled = isDark && Boolean(input.trueBlack);

  const baseTheme: MD3Theme = isDark ? MD3DarkTheme : MD3LightTheme;
  const base = isAmoled ? BASE_AMOLED : isDark ? BASE_DARK : BASE_LIGHT;
  const accent = MONO[isDark ? "dark" : "light"];
  const semantic = isDark ? SEMANTIC_DARK : SEMANTIC_LIGHT;

  const elevation = buildElevationColors(base.surface, base.elevationOverlay);

  const merged: MD3Theme["colors"] = {
    ...baseTheme.colors,

    primary: accent.primary,
    onPrimary: accent.onPrimary,
    primaryContainer: accent.primaryContainer,
    onPrimaryContainer: accent.onPrimaryContainer,
    secondary: accent.secondary,
    onSecondary: accent.onSecondary,
    secondaryContainer: accent.secondaryContainer,
    onSecondaryContainer: accent.onSecondaryContainer,
    tertiary: accent.tertiary,
    onTertiary: accent.onTertiary,
    tertiaryContainer: accent.tertiaryContainer,
    onTertiaryContainer: accent.onTertiaryContainer,

    // inversePrimary — used by SnackBar action buttons, FAB on colored surfaces
    inversePrimary: isDark ? accent.primaryContainer : accent.primary,

    background: base.background,
    onBackground: base.onBackground,
    surface: base.surface,
    onSurface: base.onSurface,
    surfaceVariant: base.surfaceVariant,
    onSurfaceVariant: base.onSurfaceVariant,
    outline: base.outline,
    outlineVariant: base.outlineVariant,
    error: base.error,
    onError: base.onError,
    errorContainer: base.errorContainer,
    onErrorContainer: base.onErrorContainer,
    inverseSurface: base.inverseSurface,
    inverseOnSurface: base.inverseOnSurface,
    shadow: base.shadow,
    scrim: base.scrim,

    backdrop: color(base.shadow).alpha(0.4).rgb().string(),
    surfaceDisabled: color(base.onSurface).alpha(0.12).rgb().string(),
    onSurfaceDisabled: color(base.onSurface).alpha(0.38).rgb().string(),
    elevation,
  };

  return {
    ...baseTheme,
    roundness: 12,
    colors: merged,
    fonts: paperFonts,
    semantic,
  };
}
