import type { Lang } from '../data/content';

export const LANG_STORAGE_KEY = 'islam_saeid_lang';
const WORK_HASH_PREFIX = '#work/';

/**
 * Resolves initial language with URL query param taking highest precedence (?lang=en | ?lang=ar),
 * falling back to persisted preference, and defaulting to Arabic ('ar').
 */
export function parseInitialLang(search: string, stored?: string | null): Lang {
  try {
    const params = new URLSearchParams(search);
    const param = params.get('lang')?.trim().toLowerCase();
    if (param === 'en' || param === 'ar') {
      return param;
    }
  } catch {
    // Ignore malformed search strings
  }

  if (stored === 'en' || stored === 'ar') {
    return stored;
  }

  return 'ar';
}

/**
 * Extracts a validated portfolio work ID from a URL hash like `#work/campaigns-woody`.
 * Works reliably on static GitHub Pages without requiring server-side rewrites.
 */
export function parseWorkIdFromHash(
  hash: string,
  validIds: ReadonlySet<string>
): string | null {
  if (!hash || !hash.startsWith(WORK_HASH_PREFIX)) {
    return null;
  }

  const rawId = decodeURIComponent(hash.slice(WORK_HASH_PREFIX.length)).trim();
  if (!rawId || !validIds.has(rawId)) {
    return null;
  }

  return rawId;
}

/**
 * Builds a clean hash fragment for a portfolio work item.
 */
export function buildWorkHash(workId: string): string {
  return `${WORK_HASH_PREFIX}${encodeURIComponent(workId)}`;
}

/**
 * Builds a shareable absolute URL for a specific project and language,
 * compatible with GitHub Pages custom root domain (islamsaeid.me).
 */
export function buildProjectShareUrl(
  origin: string,
  pathname: string,
  lang: Lang,
  workId: string
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const query = `?lang=${lang}`;
  return `${cleanOrigin}${cleanPath}${query}${buildWorkHash(workId)}`;
}

const VALID_SECTION_HASH_IDS = new Set([
  'results',
  'work',
  'services',
  'journey',
  'events',
  'roi-estimator',
  'diploma',
  'diploma-form',
  'credentials',
  'contact',
]);

/**
 * Extracts a validated in-page section ID from a URL hash like `#diploma` or `#roi-estimator`.
 */
export function parseSectionIdFromHash(hash: string): string | null {
  if (!hash || !hash.startsWith('#') || hash.startsWith(WORK_HASH_PREFIX)) {
    return null;
  }
  const cleanId = decodeURIComponent(hash.slice(1)).trim();
  if (!cleanId || !VALID_SECTION_HASH_IDS.has(cleanId)) {
    return null;
  }
  return cleanId;
}

/**
 * Builds a shareable URL preserving the current language parameter and optional hash.
 */
export function buildLangUrl(
  origin: string,
  pathname: string,
  lang: Lang,
  hash = ''
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const safeHash = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : '';
  return `${cleanOrigin}${cleanPath}?lang=${lang}${safeHash}`;
}
