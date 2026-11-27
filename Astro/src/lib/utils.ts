/**
 * Normalises a path so `/about`, `/about/` and the built `/about.html`
 * (build.format "file") compare equal. `/index.html` becomes `/`.
 */
export function normalizePath(path: string): string {
  let p = path.replace(/\.html$/, '').replace(/\/index$/, '/');
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p || '/';
}

/** Attributes the theme puts on the link that points to the current page (styled by .w--current). */
export function currentAttrs(url: string, pathname: string) {
  const isCurrent = normalizePath(url) === normalizePath(pathname);
  return {
    isCurrent,
    ariaCurrent: isCurrent ? ('page' as const) : undefined,
    currentClass: isCurrent ? ' w--current' : '',
  };
}
