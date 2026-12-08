// هاتف الاستقبال المعروض للمراجع. يُضبط بمتغير البيئة NEXT_PUBLIC_CLINIC_PHONE
export const CLINIC_PHONE = process.env.NEXT_PUBLIC_CLINIC_PHONE || "07711112222";

export const shortDoctorName = (name) => name.replace("د. ", "");
