import type { ReactElement } from "react";
import { useIsClient } from "./useIsClient";

/** What `useServerFormValue` hands back: the name for Radix's own field, and the inputs to draw beside it. */
interface ServerFormValue {
  /** The `name` to give the Radix primitive: none until the page is running, so the form is sent one value, not two, and none while disabled. */
  liveName: string | undefined;
  /** False in the server's HTML and while hydrating. */
  isClient: boolean;
  /** Hidden inputs holding the value, in the server's HTML only. */
  serverInputs: ReactElement[] | null;
}

/**
 * Sends a field's value from a form that is submitted without JavaScript, or before it has loaded. Radix's `Select` and
 * `Slider` fill their hidden native field only after hydration, so the server's HTML names a field with no value in it.
 * Until the page is running, the value goes in plain hidden inputs and Radix's own field has no name; after that, Radix's
 * field takes over and the inputs are gone.
 */
export function useServerFormValue(
  name: string | undefined,
  values: readonly (string | number)[],
  { form, disabled }: { form?: string; disabled?: boolean },
): ServerFormValue {
  const isClient = useIsClient();
  // The name Radix sends it under.
  const sentName = values.length > 1 ? `${name}[]` : name;
  return {
    isClient,
    // Radix does not disable the field it draws for a slider, so a disabled one is kept out of the form by having no name.
    liveName: isClient && !disabled ? name : undefined,
    serverInputs:
      isClient || !name
        ? null
        : values.map((value, index) => (
            <input key={index} type="hidden" name={sentName} form={form} value={value} disabled={disabled} />
          )),
  };
}
