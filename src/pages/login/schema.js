import { z } from "zod";
import i18n from "@/i18n";

// دالة (لا ثابت) حتى تُترجم الرسائل حسب اللغة الحالية وقت التحقق
export const getLoginSchema = () =>
  z.object({
    username: z.string().trim().min(1, i18n.t("auth:errors.username")),
    password: z.string().min(1, i18n.t("auth:errors.password")),
  });
