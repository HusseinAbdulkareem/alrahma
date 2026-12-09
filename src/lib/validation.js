import i18n from "@/i18n";

export const toErrors = (issues) => {
  const errors = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
};

export const msg = (key, params) => ({
  error: () => i18n.t(key, typeof params === "function" ? params() : params),
});
