import { Text as RNText } from "react-native";
import { cn } from "@/lib/cn";

const WEIGHTS = {
  regular: "font-cairo",
  medium: "font-cairo-medium",
  bold: "font-cairo-bold",
};

// النص الأساسي: خط Cairo، وحجم 17 لراحة كبار السن
export default function Text({ weight = "regular", className, ...props }) {
  return (
    <RNText
      className={cn("text-[17px] leading-7 text-foreground", WEIGHTS[weight], className)}
      {...props}
    />
  );
}
