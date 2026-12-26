/** One mounted `ThemeProvider`: how many providers are above it, and the theme it asks for. */
export interface MountedTheme {
  depth: number;
  theme: string;
}

/** Every mounted provider, in the order they mounted (or last changed). */
const mounted: MountedTheme[] = [];

/** What `data-theme` was before the first provider mounted, put back when the last one leaves. */
let pageTheme: string | undefined;

/** The provider whose theme the page shows: the deepest one, and of two at the same depth the one that came last. */
export function shownTheme(): MountedTheme | undefined {
  return mounted.reduce<MountedTheme | undefined>(
    (shown, entry) => (shown === undefined || entry.depth >= shown.depth ? entry : shown),
    undefined,
  );
}

function applyShownTheme() {
  const theme = mounted.length > 0 ? shownTheme()?.theme : pageTheme;
  if (theme === undefined) delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

/**
 * Adds a provider's theme to the list and shows the deepest one on the page. The returned function takes it off again and
 * shows what is left. A list, and not each provider putting back the value it found, because React runs a child's effects
 * before its parent's (so the outer provider would write last) and because the outer theme can change while the inner one
 * is mounted (so the value found would be out of date).
 */
export function mountTheme(entry: MountedTheme): () => void {
  if (mounted.length === 0) pageTheme = document.documentElement.dataset.theme;
  mounted.push(entry);
  applyShownTheme();
  return () => {
    mounted.splice(mounted.indexOf(entry), 1);
    applyShownTheme();
  };
}
