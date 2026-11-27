export interface PrefetchEntry {
  readonly url: string;
  readonly image: HTMLImageElement;
}

interface NetworkInformationLike {
  readonly saveData?: boolean;
}

interface NavigatorWithCapabilities extends Navigator {
  readonly connection?: NetworkInformationLike;
  readonly deviceMemory?: number;
}

function isSaveDataEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as NavigatorWithCapabilities).connection;
  return conn?.saveData === true;
}

/**
 * Resolves adaptive LRU bitmap cap so iOS Safari / low-RAM mobile devices stay
 * well below the 190 MB WebKit memory ceiling (3 decoded bitmaps ≈ 25 MB RGBA),
 * while desktop sessions retain 5 decoded bitmaps for instant transitions.
 */
export function resolveAdaptivePrefetchCap(): number {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 5;
  }
  const nav = navigator as NavigatorWithCapabilities;
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
  const coarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const compactViewport = window.innerWidth <= 960;

  return lowMemory || coarsePointer || compactViewport ? 3 : 5;
}

/**
 * Predictive 1-step image prefetcher using `Image` + `decode()` with an
 * adaptive LRU cap (3 decoded bitmaps on mobile/coarse-pointer/<=4GB RAM,
 * 5 on desktop) to stay strictly within the mobile Safari VRAM/RAM budget.
 */
export class ImagePrefetcher {
  private readonly maxEntries: number;
  private readonly cache = new Map<string, HTMLImageElement>();
  private readonly inFlight = new Map<string, Promise<boolean>>();

  constructor(maxEntries: number = resolveAdaptivePrefetchCap()) {
    this.maxEntries = Math.max(1, maxEntries);
  }

  getMaxEntries(): number {
    return this.maxEntries;
  }

  hasDecoded(url: string): boolean {
    return this.cache.has(url);
  }

  getCacheSize(): number {
    return this.cache.size;
  }

  async prefetch(url: string): Promise<boolean> {
    if (!url || typeof window === 'undefined' || typeof Image === 'undefined') {
      return false;
    }

    if (isSaveDataEnabled()) {
      return false;
    }

    const existing = this.cache.get(url);
    if (existing) {
      // Refresh LRU recency
      this.cache.delete(url);
      this.cache.set(url, existing);
      return true;
    }

    const pending = this.inFlight.get(url);
    if (pending) {
      return pending;
    }

    const task = this.loadAndDecode(url).finally(() => {
      this.inFlight.delete(url);
    });

    this.inFlight.set(url, task);
    return task;
  }

  async prefetchBatch(urls: readonly string[]): Promise<void> {
    const uniqueUrls = Array.from(new Set(urls)).slice(0, this.maxEntries);
    await Promise.all(uniqueUrls.map((url) => this.prefetch(url)));
  }

  clear(): void {
    for (const img of this.cache.values()) {
      img.src = '';
    }
    this.cache.clear();
    this.inFlight.clear();
  }

  private async loadAndDecode(url: string): Promise<boolean> {
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;

      if (typeof img.decode === 'function') {
        await img.decode();
      } else {
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error(`Image load error: ${url}`));
        });
      }

      this.storeWithLruEviction(url, img);
      return true;
    } catch {
      return false;
    }
  }

  private storeWithLruEviction(url: string, img: HTMLImageElement): void {
    if (this.cache.has(url)) {
      this.cache.delete(url);
    }

    while (this.cache.size >= this.maxEntries) {
      const oldestKey = this.cache.keys().next().value;
      if (!oldestKey) break;
      const evicted = this.cache.get(oldestKey);
      if (evicted) {
        evicted.src = '';
      }
      this.cache.delete(oldestKey);
    }

    this.cache.set(url, img);
  }
}

export const sharedImagePrefetcher = new ImagePrefetcher();
