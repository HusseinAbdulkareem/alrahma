import { I18nManager } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

export default function Chevron({ size = 20, color = "#5A6A8C", back = false }) {
  const toEnd = back ? !I18nManager.isRTL : I18nManager.isRTL;
  const Icon = toEnd ? ChevronLeft : ChevronRight;
  return <Icon size={size} color={color} />;
}
