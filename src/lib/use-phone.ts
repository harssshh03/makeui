import * as React from "react";

const QUERY = "(max-width: 639px)";
const watch = (call: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", call);
  return () => media.removeEventListener("change", call);
};

/** True below Tailwind's `sm`. False on the server. */
export const usePhone = () => React.useSyncExternalStore(watch, () => window.matchMedia(QUERY).matches, () => false);
