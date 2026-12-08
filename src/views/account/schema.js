import { z } from "zod";
import i18n from "@/i18n";
import { personFields } from "@/lib/person-schema";

export const RELATIONS = ["son", "daughter", "mother", "father", "wife", "husband", "other"];

// الصلة تحدد الجنس تلقائيًا، وبس "فرد آخر" نسأل عن الجنس
export const GENDER_OF = { son: "male", father: "male", husband: "male", daughter: "female", mother: "female", wife: "female" };

export const memberSchema = () =>
  z.object({ ...personFields(), relation: z.enum(RELATIONS, { message: i18n.t("family.errors.relation") }) });
