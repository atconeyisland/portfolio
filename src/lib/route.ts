import { useSyncExternalStore } from 'react';

export type RouteKind = 'work' | 'sandbox';

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', emit);
  window.addEventListener('popstate', emit);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const parseSlug = (hash: string): string | null => /^#\/(?:work|sandbox)\/([\w-]+)$/.exec(hash)?.[1] ?? null;

/** The project slug in the URL hash. The hash is the single source of truth for the open window. */
export const useProjectSlug = (): string | null =>
  parseSlug(useSyncExternalStore(subscribe, () => location.hash, () => ''));

export function openRoute(kind: RouteKind, slug: string, options: { replace?: boolean } = {}): void {
  const hash = `#/${kind}/${slug}`;
  if (options.replace) history.replaceState({ archive: true }, '', hash);
  else history.pushState({ archive: true }, '', hash);
  emit();
}

export function closeRoute(): void {
  // Entries we pushed can be popped, which keeps the back button and the close button equivalent.
  if ((history.state as { archive?: boolean } | null)?.archive) {
    history.back();
    return;
  }
  history.replaceState(null, '', location.pathname + location.search);
  emit();
}