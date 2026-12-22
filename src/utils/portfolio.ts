import type { Lang, WorkCategory, WorkItem } from '../data/content';

export function filterWorks(works: readonly WorkItem[], category: WorkCategory): WorkItem[] {
  if (category === 'all') {
    return [...works];
  }
  return works.filter((item) => item.category === category);
}

export function getCategoryCounts(works: readonly WorkItem[]): Record<WorkCategory, number> {
  const counts: Record<WorkCategory, number> = {
    all: works.length,
    campaigns: 0,
    social: 0,
    photo: 0,
    packaging: 0,
    websites: 0,
    branding: 0,
  };

  for (const item of works) {
    counts[item.category] += 1;
  }

  return counts;
}

export function formatEditorialIndex(positionOneBased: number, total: number): string {
  const padWidth = Math.max(2, String(total).length);
  const current = String(Math.max(1, Math.min(positionOneBased, total))).padStart(padWidth, '0');
  const max = String(Math.max(1, total)).padStart(padWidth, '0');
  return `${current} / ${max}`;
}

export function getNextLightboxIndex(current: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return ((current + delta) % length + length) % length;
}

export function getDirectionForLang(lang: Lang): 'rtl' | 'ltr' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

export function computeSwipeDelta(
  startX: number,
  endX: number,
  dir: 'rtl' | 'ltr',
  threshold = 45
): -1 | 0 | 1 {
  const dx = endX - startX;
  if (Math.abs(dx) < threshold) return 0;
  // In LTR, swiping left (dx < 0) advances to next (+1). In RTL, swiping right (dx > 0) advances (+1).
  if (dir === 'rtl') {
    return dx > 0 ? 1 : -1;
  }
  return dx < 0 ? 1 : -1;
}

export function formatCounterValue(
  currentValue: number,
  prefix = '',
  suffix = ''
): string {
  return `${prefix}${Math.round(currentValue)}${suffix}`;
}
