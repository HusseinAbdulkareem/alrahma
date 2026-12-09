import "../../global.css";
import "@/i18n";
import { useEffect } from "react";
import { LogBox } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useFonts, Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold } from "@expo-google-fonts/cairo";
import ToastHost from "@/components/ui/ToastHost";
import { queryClient } from "@/lib/query";
import { hydrate, useSession } from "@/lib/session";

SplashScreen.preventAutoHideAsync().catch(() => {});
LogBox.ignoreLogs(["ImageBackground is deprecated"]);

function RootStack() {
  const { token } = useSession();

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#F6F9FD" } }}>
      <Stack.Protected guard={!token}>
        <Stack.Screen name="login" />
      </Stack.Protected>
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="booking" options={{ presentation: "modal" }} />
        <Stack.Screen name="family/new" options={{ presentation: "modal" }} />
        <Stack.Screen name="lab/[patientId]/[id]" />
        <Stack.Screen name="notifications" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const { ready } = useSession();
  const [fontsLoaded, fontError] = useFonts({ Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold });

  useEffect(() => {
    hydrate().catch(() => {});
  }, []);

  useEffect(() => {
    if (ready && (fontsLoaded || fontError)) SplashScreen.hideAsync().catch(() => {});
  }, [ready, fontsLoaded, fontError]);

  if (!ready || (!fontsLoaded && !fontError)) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" />
          <RootStack />
          <ToastHost />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
