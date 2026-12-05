import { View } from "react-native";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/cn";

export default function Avatar({ name, size = 44, className }) {
  const initial = name?.trim()?.[0] ?? "؟";
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2 }}
      className={cn("items-center justify-center bg-primary/10", className)}
    >
      <Text weight="bold" className="text-primary" style={{ fontSize: size * 0.42, lineHeight: size * 0.6 }}>
        {initial}
      </Text>
    </View>
  );
}
