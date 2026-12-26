import { useRef, useState } from "react";
import type { ChangeEvent, CompositionEvent, KeyboardEvent } from "react";

/** A key the input method has for itself: while it composes, and the one that ends it (which Safari sends after the end). */
export const isInputMethodKey = (event: KeyboardEvent): boolean =>
  event.nativeEvent.isComposing || event.key === "Process" || event.keyCode === 229;

export interface SegmentCompositionOptions<Segment extends string, Base> {
  /** What the field holds as a composition begins: every step of it is read again from here. */
  base: () => Base;
  /** Feeds the composed text into the field from `base`, starting at `segment`; returns the segment typing ended on. */
  type: (segment: Segment, text: string, base: Base, final: boolean) => Segment;
  /** Moves focus to a segment. */
  focus: (segment: Segment) => void;
}

/**
 * Text written with an input method (Japanese, Chinese, Korean, and some phone keyboards) into a field made of segments,
 * shared by `DatePicker` and `TimePicker`. Each step of a composition sends the whole text again, so it is read from where
 * the field was when the composition began, never added to the step before. The segment keeps the raw text meanwhile, since
 * rewriting it or moving focus would make the input method write it a second time.
 */
export function useSegmentComposition<Segment extends string, Base>({ base, type, focus }: SegmentCompositionOptions<Segment, Base>) {
  const [raw, setRaw] = useState<{ segment: Segment; text: string } | null>(null);
  const started = useRef<{ segment: Segment; base: Base } | null>(null);

  return {
    /** The raw text to draw in a segment while it is being composed in, or `undefined`. */
    textOf: (segment: Segment): string | undefined => (raw?.segment === segment ? raw.text : undefined),
    /** Takes a change that belongs to a composition; false for any other, which is the field's to read. */
    change: (event: ChangeEvent<HTMLInputElement>, segment: Segment): boolean => {
      const { data, inputType } = event.nativeEvent as InputEvent;
      if (!started.current) {
        // Firefox sends the finished text once more after the end, which has been read by then.
        return inputType === "insertCompositionText" || inputType === "insertFromComposition";
      }
      setRaw({ segment, text: event.target.value });
      if (data !== null && data !== undefined) type(segment, data, started.current.base, false);
      return true;
    },
    onCompositionStart: (event: CompositionEvent<HTMLInputElement>, segment: Segment) => {
      started.current = { segment, base: base() };
      setRaw({ segment, text: event.currentTarget.value });
    },
    onCompositionEnd: (event: CompositionEvent<HTMLInputElement>, segment: Segment) => {
      const from = started.current;
      started.current = null;
      setRaw(null);
      if (!from) return;
      const input = event.currentTarget;
      const next = type(segment, event.data, from.base, true);
      if (next === segment) return;
      // Leaving the segment also ends a composition, and focus is then on its way elsewhere: move on only if it stayed.
      setTimeout(() => {
        if (input.ownerDocument.activeElement === input) focus(next);
      }, 0);
    },
  };
}
