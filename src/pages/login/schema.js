import { z } from "zod";
import i18n from "@/i18n";

// دالة (مو ثابت) حتى الرسائل تنترجم حسب اللغة الحالية وقت التحقق
export const getLoginSchema = () =>
  z.object({
    username: z.string().trim().min(1, i18n.t("auth:errors.username")),
    password: z.string().trim().min(1, i18n.t("auth:errors.password")),
  });
