import { useMemo } from "react";
import { useColorScheme } from "react-native";
import {
  MD3DarkTheme,
  MD3LightTheme,
  adaptNavigationTheme,
  MD3Theme,
} from "react-native-paper";
import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
} from "@react-navigation/native";
import { brand, darkSurface, lightSurface } from "@/theme/colors";
import { useAppSelector } from "@/store/hooks";

function buildPaperTheme(dark: boolean): MD3Theme {
  const base = dark ? MD3DarkTheme : MD3LightTheme;
  const surface = dark ? darkSurface : lightSurface;

  return {
    ...base,
    roundness: 3,
    colors: {
      ...base.colors,
      primary: dark ? brand.primaryDark : brand.primary,
      secondary: dark ? brand.secondaryDark : brand.secondary,
      error: dark ? brand.errorDark : brand.error,
      background: surface.background,
      surface: surface.surface,
      surfaceVariant: surface.surfaceVariant,
      outline: surface.outline,
      onSurface: surface.onSurface,
      onSurfaceVariant: surface.onSurfaceVariant,
    },
  };
}

export function useAppTheme() {
  const systemScheme = useColorScheme();
  const preference = useAppSelector((s) => s.theme.preference);
  const scheme = preference === "system" ? (systemScheme ?? "light") : preference;
  const dark = scheme === "dark";

  return useMemo(() => {
    const paperTheme = buildPaperTheme(dark);
    const { LightTheme, DarkTheme } = adaptNavigationTheme({
      reactNavigationLight: NavigationDefaultTheme,
      reactNavigationDark: NavigationDarkTheme,
      materialLight: MD3LightTheme,
      materialDark: MD3DarkTheme,
    });
    const navBase = dark ? DarkTheme : LightTheme;
    const navigationTheme = {
      ...navBase,
      colors: {
        ...navBase.colors,
        primary: paperTheme.colors.primary,
        background: paperTheme.colors.background,
        card: paperTheme.colors.surface,
        border: paperTheme.colors.outline,
      },
    };

    return { paperTheme, navigationTheme, scheme: dark ? "dark" : "light" } as const;
  }, [dark]);
}
