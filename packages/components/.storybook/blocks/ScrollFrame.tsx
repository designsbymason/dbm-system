import { useIsScrollable } from "@dbm-system/utils";
import { isValidElement, useRef } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

/**
 * The box a docs table scrolls in sideways on a narrow screen, so the page does not (WCAG 1.4.10). While the table is wider
 * than the box it is a named region and a tab stop, so the keyboard can scroll it (2.1.1); a table that fits adds neither.
 * Not part of the published package.
 */
export function ScrollFrame({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const scrolls = useIsScrollable(ref, "x");
  return (
    <div
      ref={ref}
      className={["dbm-scrollframe", className].filter(Boolean).join(" ")}
      {...(scrolls ? { role: "region", "aria-label": label, tabIndex: 0 } : undefined)}
    >
      {children}
    </div>
  );
}

/** The words of a table's header cells, to name its scroll box by. */
function headings(node: ReactNode): string[] {
  if (Array.isArray(node)) return node.flatMap(headings);
  if (typeof node === "string") return node.trim() ? [node.trim()] : [];
  if (!isValidElement<{ children?: ReactNode }>(node)) return [];
  return headings(node.props.children);
}

/** A table written in Markdown, on any docs page (`parameters.docs.components.table` in preview.tsx). */
export function MarkdownTable({ children, ...props }: ComponentPropsWithoutRef<"table">) {
  const head = Array.isArray(children) ? children[0] : children;
  return (
    <ScrollFrame className="dbm-scrollframe--markdown" label={`Table: ${headings(head).join(", ")}`}>
      <table {...props}>{children}</table>
    </ScrollFrame>
  );
}
