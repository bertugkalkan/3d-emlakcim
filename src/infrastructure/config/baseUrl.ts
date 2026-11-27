/**
 * Joins an application-root relative path (e.g. `/assets/...`, `/data/...`)
 * with Vite's configured `BASE_URL` (e.g. `/` locally or `/3d-emlakcim/` on
 * GitHub Pages) without double-prefixing or mutating external/data URIs.
 */
export function withBaseUrl(
  path: string,
  baseUrl: string = import.meta.env.BASE_URL ?? '/',
): string {
  if (!path) {
    return path;
  }

  // Leave absolute external URLs, protocol-relative URLs, and data/blob URIs untouched
  if (/^(?:[a-z][a-z\d+\-.]*:|\/\/)/i.test(path)) {
    return path;
  }

  const normalizedBase =
    baseUrl === '' || baseUrl === '/'
      ? '/'
      : `/${baseUrl.replace(/^\/+|\/+$/g, '')}/`;

  if (
    normalizedBase !== '/' &&
    (path === normalizedBase.slice(0, -1) || path.startsWith(normalizedBase))
  ) {
    return path;
  }

  if (path.startsWith('/')) {
    return `${normalizedBase}${path.replace(/^\/+/, '')}`;
  }

  return `${normalizedBase}${path}`;
}
