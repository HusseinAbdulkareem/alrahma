import { z } from "zod";
import i18n from "@/i18n";

export const getLoginSchema = () =>
  z.object({
    username: z.string().trim().min(1, i18n.t("auth:errors.username")),
    password: z.string().min(1, i18n.t("auth:errors.password")),
  });
