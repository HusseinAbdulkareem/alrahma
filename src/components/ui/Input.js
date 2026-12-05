import { I18nManager, StyleSheet, TextInput, View } from "react-native";
import Text from "@/components/ui/Text";
import { cn } from "@/lib/cn";

// المحاذاة تتبع اتجاه الواجهة (RN ما يحاذي النص العربي لليمين تلقائيًا بالإدخال)
const align = { textAlign: I18nManager.isRTL ? "right" : "left" };

// لوحات المفاتيح العربية تكتب أرقامًا هندية (١٢٣): نحوّلها لأرقام إنجليزية بحقول الأرقام حتى يمر التحقق
const NUMERIC_KEYBOARDS = ["phone-pad", "number-pad", "numeric", "decimal-pad"];
const toWesternDigits = (s) =>
  s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

export default function Input({ label, error, invalid, className, style, onChangeText, ...props }) {
  const numeric = NUMERIC_KEYBOARDS.includes(props.keyboardType);
  return (
    <View className="gap-1.5">
      {label ? (
        <Text weight="medium" className="text-[15px]">
          {label}
        </Text>
      ) : null}
      <TextInput
        placeholderTextColor="#5A6A8C"
        className={cn(
          "h-[52px] rounded-xl border bg-card px-4 font-cairo text-[18px] text-foreground",
          error || invalid ? "border-destructive" : "border-input",
          className,
        )}
        style={StyleSheet.flatten([align, style])}
        onChangeText={numeric && onChangeText ? (v) => onChangeText(toWesternDigits(v)) : onChangeText}
        {...props}
      />
      {error ? <Text className="text-[14px] leading-6 text-destructive">{error}</Text> : null}
    </View>
  );
}
