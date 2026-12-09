import { ActivityIndicator, Pressable, View } from "react-native";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/cn";

const VARIANTS = {
  primary: { box: "bg-primary", text: "text-primary-foreground", spin: "#FFFFFF" },
  outline: { box: "border border-border bg-card", text: "text-foreground", spin: "#1F4FB7" },
  soft: { box: "bg-primary/10", text: "text-primary", spin: "#1F4FB7" },
  danger: { box: "border border-destructive/30 bg-destructive/10", text: "text-destructive", spin: "#AD1F1F" },
  ghost: { box: "bg-transparent", text: "text-primary", spin: "#1F4FB7" },
};

export default function Button({
  title,
  onPress,
  variant = "primary",
  icon,
  loading = false,
  disabled = false,
  className,
  size = "lg",
}) {
  const v = VARIANTS[variant];
  const off = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      className={cn(
        "flex-row items-center justify-center gap-2 rounded-xl active:opacity-80",
        size === "lg" ? "h-[52px] px-5" : "h-10 px-3",
        v.box,
        off && "opacity-50",
        className,
      )}
    >
      {loading ? (
        <ActivityIndicator color={v.spin} />
      ) : (
        <>
          {icon ? <View>{icon}</View> : null}
          <Text weight="bold" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} className={cn(size === "lg" ? "text-[17px]" : "text-[15px]", v.text)}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}
