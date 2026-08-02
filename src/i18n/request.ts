import { getRequestConfig } from "next-intl/server";

// Single-locale setup (no i18n routing). The point of the demo is the
// discipline of routing every string through `t()`, not multi-locale support.
export const locale = "en";

export default getRequestConfig(async () => {
  return {
    locale,
    messages: (await import("../../messages/en.json")).default,
  };
});
