import { Redirect } from "expo-router";
import { useApp } from "@/lib/store";

export default function Index() {
  const { signedIn, role } = useApp();
  if (!signedIn) return <Redirect href="/login" />;
  return <Redirect href={role === "doctor" ? "/(doctor)" : "/(tabs)"} />;
}
