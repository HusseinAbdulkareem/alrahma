export function validateUserForm(form) {
  const errors = {};

  if (!form.name?.trim()) {
    errors.name = "الاسم مطلوب";
  }

  if (!form.email?.trim()) {
    errors.email = "البريد الإلكتروني مطلوب";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = "صيغة البريد الإلكتروني غير صحيحة";
  }

  return errors;
}
