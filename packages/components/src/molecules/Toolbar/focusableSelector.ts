/** Anything in a bar the keyboard can reach: an item outside the roving order still has `tabindex="-1"`, hence the elements by name. */
export const focusableSelector =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
