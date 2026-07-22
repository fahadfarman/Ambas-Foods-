import "react-native-gesture-handler";
import React from "react";
import { StatusBar } from "expo-status-bar";
import { Provider as ReduxProvider } from "react-redux";
import { PaperProvider } from "react-native-paper";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { store } from "@/store";
import { RootNavigator } from "@/navigation/RootNavigator";
import { useAppTheme } from "@/theme/useAppTheme";
import { AuthProvider } from "@/hooks/useAuth";

function ThemedApp() {
  const { paperTheme, navigationTheme, scheme } = useAppTheme();

  return (
    <PaperProvider theme={paperTheme}>
      <NavigationContainer theme={navigationTheme}>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
        <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      </NavigationContainer>
    </PaperProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ReduxProvider store={store}>
        <ThemedApp />
      </ReduxProvider>
    </SafeAreaProvider>
  );
}
