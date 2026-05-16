export const safeText = (value, fallback = "") => {
  if (value == null) return fallback;
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (value?.error) return String(value.error);
  if (value?.message) return safeText(value.message, fallback);
  if (value?.text) return String(value.text);
  return fallback;
};
