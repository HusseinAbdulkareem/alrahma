import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CheckCircle2, Info, TriangleAlert } from "lucide-react-native";
import Text from "@/components/ui/Text";
import { useToasts } from "@/lib/toast";

const STYLES = {
  success: { Icon: CheckCircle2, color: "#116940", bg: "#E8F4EC", border: "border-success/30" },
  error: { Icon: TriangleAlert, color: "#AD1F1F", bg: "#FBEBEB", border: "border-destructive/30" },
  info: { Icon: Info, color: "#1F4FB7", bg: "#FFFFFF", border: "border-border" },
};

export default function ToastHost() {
  const items = useToasts();
  const insets = useSafeAreaInsets();
  if (items.length === 0) return null;

  return (
    <View pointerEvents="none" className="absolute inset-x-0 top-0 gap-2 px-4" style={{ paddingTop: insets.top + 8 }}>
      {items.map(({ id, kind, title, description }) => {
        const { Icon, color, bg, border } = STYLES[kind];
        return (
          <View key={id} className={`flex-row items-start gap-3 rounded-2xl border p-4 shadow-sm ${border}`} style={{ backgroundColor: bg }}>
            <Icon size={22} color={color} />
            <View className="flex-1">
              <Text weight="bold" className="text-[16px] leading-6">
                {title}
              </Text>
              {description ? <Text className="text-[14px] leading-6 text-muted-foreground">{description}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
