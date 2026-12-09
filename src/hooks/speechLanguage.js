/** The browser's English locale (e.g. en-IN, en-GB), or en-US. */
export const speechLanguage = () => {
  const lang = typeof navigator !== "undefined" ? navigator.language : "";
  return lang?.toLowerCase().startsWith("en") ? lang : "en-US";
};
