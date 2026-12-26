import { isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";

/** What React puts in an element's `type` when the element was written in a server file: a reference to the component, not the component. */
interface ServerReference {
  $$typeof?: symbol;
  _init?: (payload: unknown) => unknown;
  _payload?: unknown;
}

const LAZY = Symbol.for("react.lazy");

/**
 * The component an element is made of. In a Next.js server file React replaces a component with a reference to it, so `element.type` is
 * never equal to the component itself; this follows the reference (ADR-0292). React has no public way to do that, so it reads the two
 * fields React's own renderer reads, and `check-fresh-app` compares both kinds of file so a React release that changes them is noticed.
 *
 * A reference whose code is still loading suspends, as drawing the element would. A component of the app's own made with `React.lazy` (its
 * payload has a `_status`) is left alone: it is never one of ours, and following it would start loading it early.
 */
export function elementType(element: ReactElement): unknown {
  const type = element.type as unknown as ServerReference;
  if (typeof type !== "object" || type === null || type.$$typeof !== LAZY || typeof type._init !== "function") return type;
  const payload = type._payload;
  if (typeof payload === "object" && payload !== null && "_status" in payload) return type;
  return type._init(payload);
}

/** Whether a child is an element of one of our own components, in a server file as in a client one. Never compare `child.type` directly. */
export function isElementOf<Props = Record<string, unknown>>(child: ReactNode, component: unknown): child is ReactElement<Props> {
  return isValidElement(child) && elementType(child) === component;
}

/** The `displayName` of the component an element is made of, for a part that can't be imported where it is looked for. */
export function elementName(element: ReactElement): string | undefined {
  const type = elementType(element);
  return typeof type === "string" ? undefined : (type as { displayName?: string } | null | undefined)?.displayName;
}
