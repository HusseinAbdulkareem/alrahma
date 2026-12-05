import { Pressable, View } from "react-native";
import { cn } from "@/lib/cn";

// بطاقة مسطحة بحد رفيع (بدون ظلال ثقيلة)
export default function Card({ className, onPress, children, ...props }) {
  const base = "rounded-2xl border border-border bg-card p-4";
  if (onPress) {
    return (
      <Pressable onPress={onPress} className={cn(base, "active:opacity-80", className)} {...props}>
        {children}
      </Pressable>
    );
  }
  return (
    <View className={cn(base, className)} {...props}>
      {children}
    </View>
  );
}
