import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/cn";

// هيكل الصفحة: عنوان كبير + محتوى يسكرول
export default function Screen({ title, subtitle, right, children, contentClassName, tabBarSpace = true, scrollRef }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background">
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: tabBarSpace ? 24 : insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {title ? (
          <View className="mb-4 flex-row items-center justify-between gap-3 px-5">
            <View className="flex-1">
              <Text weight="bold" className="text-[26px] leading-[46px]">
                {title}
              </Text>
              {subtitle ? <Text className="text-[15px] leading-6 text-muted-foreground">{subtitle}</Text> : null}
            </View>
            {right}
          </View>
        ) : null}
        <View className={cn("gap-5 px-5", contentClassName)}>{children}</View>
      </ScrollView>
    </View>
  );
}
