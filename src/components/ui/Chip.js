import { Pressable } from "react-native";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/cn";

// شريحة اختيار (الأشخاص / الأيام / الأوقات)
export default function Chip({ label, selected, onPress, disabled, className, textClassName }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      className={cn(
        "min-h-[44px] items-center justify-center rounded-xl border px-4 active:opacity-80",
        selected ? "border-primary bg-primary" : "border-border bg-card",
        disabled && "opacity-40",
        className,
      )}
    >
      <Text
        weight="medium"
        className={cn("text-[16px]", selected ? "text-primary-foreground" : "text-foreground", textClassName)}
      >
        {label}
      </Text>
    </Pressable>
  );
}
