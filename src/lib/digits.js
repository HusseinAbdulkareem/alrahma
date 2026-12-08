// الكيبورد العربي يكتب ٠-٩ (والفارسي ۰-۹): نحوّلها ونشيل غير الأرقام
export const toDigits = (value) =>
  value
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660)
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x06f0)
    .replace(/\D/g, "");
