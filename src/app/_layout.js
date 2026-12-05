import "../../global.css";
import "@/i18n";
import { useEffect } from "react";
import { LogBox } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  useFonts,
  Cairo_400Regular,
  Cairo_600SemiBold,
  Cairo_700Bold,
} from "@expo-google-fonts/cairo";
import { AppProvider, useApp } from "@/lib/store";

SplashScreen.preventAutoHideAsync().catch(() => {});
// تحذير من مكتبة خارجية (مو من كودنا)
LogBox.ignoreLogs(["ImageBackground is deprecated"]);

// الشاشات المحمية: تنفصل فورًا عند تسجيل الخروج أو حذف الحساب وترجع لصفحة الدخول
function RootStack() {
  const { signedIn, role } = useApp();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#F6F9FD" },
      }}
    >
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" />
      </Stack.Protected>
      <Stack.Protected guard={role === "doctor"}>
        <Stack.Screen name="(doctor)" />
        <Stack.Screen name="consult/[id]" options={{ presentation: "modal" }} />
        <Stack.Screen name="patient/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={role === "patient"}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="booking" options={{ presentation: "modal" }} />
        <Stack.Screen name="family/new" options={{ presentation: "modal" }} />
        <Stack.Screen name="lab/[id]" />
        <Stack.Screen name="notifications" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Cairo_400Regular,
    Cairo_600SemiBold,
    Cairo_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <StatusBar style="dark" />
          <RootStack />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
