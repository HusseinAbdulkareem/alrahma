import { View } from "react-native";
import Text from "@/components/ui/Text";

export default function EmptyState({ icon, title, description, children }) {
  return (
    <View className="items-center gap-2 rounded-2xl border border-dashed border-border bg-card px-6 py-10">
      {icon ? <View className="mb-1 size-14 items-center justify-center rounded-2xl bg-muted">{icon}</View> : null}
      <Text weight="bold" className="text-center text-[18px]">
        {title}
      </Text>
      {description ? <Text className="text-center text-[15px] leading-6 text-muted-foreground">{description}</Text> : null}
      {children ? <View className="mt-3 self-stretch">{children}</View> : null}
    </View>
  );
}
