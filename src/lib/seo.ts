import { useEffect } from 'react';
import { APP_CONFIG } from './config';

interface SeoMetaOptions {
  title: string;
  description: string;
  path?: string;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageMeta({ title, description, path = '/' }: SeoMetaOptions) {
  useEffect(() => {
    const fullTitle = title.includes(APP_CONFIG.brandName)
      ? title
      : `${title} | ${APP_CONFIG.brandName}`;
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : APP_CONFIG.siteUrl;
    const url = `${origin}${path}`;
    const imageUrl = `${origin}/og-image.png`;

    document.title = fullTitle;
    upsertMeta('name', 'description', description);

    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', imageUrl);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);
  }, [title, description, path]);
}
