import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useLiveNotifications } from "@/hooks/useLiveNotifications";
import { CalendarDays, FolderHeart, House, UserRound } from "lucide-react-native";

export default function TabsLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  useLiveNotifications();

  const screen = (name, label, Icon) => (
    <Tabs.Screen
      name={name}
      options={{
        title: label,
        tabBarIcon: ({ color, focused }) => <Icon size={26} color={color} strokeWidth={focused ? 2.4 : 1.9} />,
      }}
    />
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#1F4FB7",
        tabBarInactiveTintColor: "#5A6A8C",
        tabBarLabelStyle: { fontFamily: "Cairo_600SemiBold", fontSize: 13, marginTop: 2 },
        tabBarStyle: {
          height: 64 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom > 0 ? insets.bottom - 4 : 8,
          backgroundColor: "#FFFFFF",
          borderTopColor: "#D6DFF0",
          borderTopWidth: 1,
          elevation: 0,
        },
      }}
    >
      {screen("index", t("tabs.home"), House)}
      {screen("appointments", t("tabs.appointments"), CalendarDays)}
      {screen("file", t("tabs.file"), FolderHeart)}
      {screen("account", t("tabs.account"), UserRound)}
    </Tabs>
  );
}
