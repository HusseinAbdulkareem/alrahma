import { Pressable, View } from "react-native";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/cn";

// تبويب مقسّم (القادمة / السابقة ...)
export default function Segmented({ options, value, onChange }) {
  return (
    <View className="flex-row rounded-xl bg-muted p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            className={cn("h-11 flex-1 items-center justify-center rounded-lg", active && "bg-card")}
          >
            <Text weight={active ? "bold" : "medium"} className={cn("text-[16px]", active ? "text-primary" : "text-muted-foreground")}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
