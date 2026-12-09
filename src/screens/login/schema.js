import { z } from "zod";
import i18n from "@/i18n";
import { personFields } from "@/lib/person-schema";

export const phoneSchema = () => z.string().regex(/^07\d{9}$/, { message: i18n.t("login.errors.phone") });

export const codeSchema = () => z.string().regex(/^\d{4}$/, { message: i18n.t("login.errors.code") });

export const registerSchema = () => z.object(personFields());

export const firstError = (result) => (result.success ? null : result.error.issues[0].message);
