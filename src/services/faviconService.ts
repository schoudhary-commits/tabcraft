/**
 * Self-contained Favicon Resolver Engine with Cache
 * Priorities:
 * 1. Extension native favicon api: chrome-extension://_favicon/?pageUrl=...&size=64
 * 2. Direct domain favicon: https://${domain}/favicon.ico
 * 3. Google high-res favicon service: https://www.google.com/s2/favicons?domain=${domain}&sz=64
 * 4. Minimal globe SVG icon fallback
 */

const FAVICON_CACHE_KEY = 'tabcraft_favicon_cache';
let memoryCache: Record<string, string> = {};

// Load cache from storage if available
if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
  try {
    chrome.storage.local.get([FAVICON_CACHE_KEY], (res) => {
      if (res[FAVICON_CACHE_KEY]) {
        memoryCache = res[FAVICON_CACHE_KEY];
      }
    });
  } catch {
    // ignore
  }
}

export function extractDomain(urlStr: string): string {
  try {
    const parsed = new URL(urlStr.startsWith('http') ? urlStr : `https://${urlStr}`);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return urlStr || 'link';
  }
}

export const GLOBE_FALLBACK_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10"/>
  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>
  <path d="M2 12h20"/>
</svg>
`)}`;

export function getFaviconUrl(url: string): string {
  if (!url) return GLOBE_FALLBACK_SVG;

  const domain = extractDomain(url);
  if (memoryCache[domain]) {
    return memoryCache[domain];
  }

  const isExtension = typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id;

  let resolvedUrl = '';
  if (isExtension) {
    try {
      resolvedUrl = `chrome-extension://${chrome.runtime.id}/_favicon/?pageUrl=${encodeURIComponent(url)}&size=64`;
    } catch {
      resolvedUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
    }
  } else {
    // Standard web preview - use Google high-res favicon service or direct favicon.ico
    resolvedUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
  }

  // Cache in memory and async storage
  memoryCache[domain] = resolvedUrl;
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    try {
      chrome.storage.local.set({ [FAVICON_CACHE_KEY]: memoryCache });
    } catch {
      // ignore
    }
  }

  return resolvedUrl;
}

export function getDirectDomainFavicon(url: string): string {
  const domain = extractDomain(url);
  return `https://${domain}/favicon.ico`;
}
