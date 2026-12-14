'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import type { Locale } from '@/lib/i18n/types';

/**
 * Swaps the homepage title and meta description into the visitor's language
 * after they switch language on /. It does nothing on first load: the
 * server-rendered metadata is what crawlers index, and running on mount used
 * to overwrite every page's description with the generic homepage one. The
 * dictionary copy (t.metadata) is homepage copy, so it never applies on any
 * other route.
 */
export default function MetadataUpdater() {
  const { t, locale, isReady } = useLanguage();
  const pathname = usePathname();
  // Locale once the saved preference has been applied; a later change is a
  // switch the visitor made on this page view.
  const initialLocale = useRef<Locale | null>(null);
  const switched = useRef(false);

  useEffect(() => {
    if (!isReady) return;
    if (initialLocale.current === null) {
      initialLocale.current = locale;
      return;
    }
    if (locale !== initialLocale.current) switched.current = true;
    if (!switched.current || pathname !== '/') return;

    document.title = t.metadata.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t.metadata.description);
  }, [isReady, locale, pathname, t]);

  return null;
}
