import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "يرجى إدخال اسم المستخدم"),
  password: z.string().trim().min(1, "يرجى إدخال كلمة المرور"),
});
