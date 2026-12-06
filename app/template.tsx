import { ViewTransition } from "react";

/**
 * Re-mounted on every navigation. <ViewTransition> turns a route change into a short cross-fade through the
 * browser's View Transitions API (no JavaScript animation, no intro screen). Browsers without support just swap.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <ViewTransition>{children}</ViewTransition>;
}
