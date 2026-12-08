// نتيجة التحليل كما يعيدها الخادم: { value, fileName } مع مرجعها { kind, unit, min, max }
export const formatResult = ({ kind, unit }, result) =>
  kind === "number" ? `${result.value} ${unit ?? ""}`.trim() : result.fileName;

export const isAbnormal = ({ kind, min, max }, result) => {
  if (kind !== "number" || !result || result.value === null) return false;
  const value = Number(result.value);
  return (min !== null && value < min) || (max !== null && value > max);
};
