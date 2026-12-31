import { useEffect, useState } from "react";
import { ANIMATION } from "../lib/constants";

interface Props {
  message: string;
  politeness?: "polite" | "assertive";
  /** Also show the message, for games that report their result nowhere else. */
  visible?: boolean;
}

export default function AriaLive({ message, politeness = "polite", visible = false }: Props) {
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    if (!message) {
      setDebounced("");
      return;
    }
    const id = window.setTimeout(() => setDebounced(message), ANIMATION.ARIA_LIVE_DEBOUNCE_MS);
    return () => window.clearTimeout(id);
  }, [message]);

  return (
    <div
      role="status"
      aria-live={politeness}
      aria-atomic="true"
      className={
        visible ? "min-h-5 shrink-0 text-center text-sm font-semibold text-fg-muted" : "sr-only"
      }
    >
      {debounced}
    </div>
  );
}
