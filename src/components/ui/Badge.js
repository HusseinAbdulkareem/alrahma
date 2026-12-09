import { View } from "react-native";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/cn";

const TONES = {
  booked: { box: "bg-primary/10", text: "text-primary" },
  waiting: { box: "bg-warning/15", text: "text-warning" },
  inConsult: { box: "bg-secondary", text: "text-secondary-foreground" },
  done: { box: "bg-muted", text: "text-muted-foreground" },
  cancelled: { box: "bg-destructive/10", text: "text-destructive" },
  noShow: { box: "bg-destructive/10", text: "text-destructive" },
  pendingPayment: { box: "bg-warning/15", text: "text-warning" },
  needsRebook: { box: "bg-warning/15", text: "text-warning" },
  success: { box: "bg-success/15", text: "text-success" },
  danger: { box: "bg-destructive/10", text: "text-destructive" },
  neutral: { box: "bg-muted", text: "text-muted-foreground" },
};

export default function Badge({ tone = "neutral", label, icon, className }) {
  const t = TONES[tone] ?? TONES.neutral;
  return (
    <View className={cn("flex-row items-center gap-1.5 self-start rounded-lg px-2.5 py-0.5", t.box, className)}>
      {icon}
      <Text weight="medium" className={cn("text-[14px] leading-6", t.text)}>
        {label}
      </Text>
    </View>
  );
}
