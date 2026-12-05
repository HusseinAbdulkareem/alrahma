import { Pressable, View } from "react-native";
import Text from "@/components/ui/Text";

export default function Section({ title, action, onAction, children }) {
  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between">
        <Text weight="bold" className="text-[19px]">
          {title}
        </Text>
        {action ? (
          <Pressable onPress={onAction} hitSlop={10}>
            <Text weight="medium" className="text-[15px] text-primary">
              {action}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}
