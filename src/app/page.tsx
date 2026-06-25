'use client';

import { useEffect, useCallback, useRef, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { fetchTopAnime, fetchTopScored, fetchByPopularity, resetPages, getFranchiseKey } from '@/lib/anime-api';
import AnimePicker from '@/components/anime-picker';
import PreferenceSliders from '@/components/preference-sliders';
import ActionButtons from '@/components/action-buttons';
import RouletteWheel from '@/components/roulette-wheel';
import HashManager from '@/components/hash-manager';
import ListManager from '@/components/list-manager';
import GenreBan from '@/components/genre-ban';

export default function Home() {
  const {
    currentAnime,
    animePool,
    poolIndex,
    watchedAnime,
    hiddenAnime,
    hiddenFranchiseKeys,
    skippedFranchiseKeys,
    preferences,
    bannedGenres,
    setCurrentAnime,
    setAnimePool,
    sortPoolByPreferences,
    setLoading,
    isLoading,
  } = useAppStore();

  const fetchingRef = useRef(false);
  const [showGenreBan, setShowGenreBan] = useState(false);

  // Get IDs for filtering
  const watchedIds = watchedAnime.map((a) => a.id);
  const hiddenIds = hiddenAnime.map((a) => a.id);

  // Filter function for anime
  const filterAnime = useCallback(
    (anime: typeof animePool[number]) => {
      // Skip already watched/hidden
      if (watchedIds.includes(anime.id) || hiddenIds.includes(anime.id)) return false;

      // Skip banned genres
      if (bannedGenres.length > 0) {
        const allTags = [...anime.genres, ...anime.themes];
        if (allTags.some((tag) => bannedGenres.includes(tag))) return false;
      }

      // Skip franchise keys that are hidden
      const franchiseKey = getFranchiseKey(anime.title);
      if (franchiseKey && hiddenFranchiseKeys.includes(franchiseKey)) return false;

      // Skip franchise keys that were skipped this session
      if (franchiseKey && skippedFranchiseKeys.includes(franchiseKey)) return false;

      return true;
    },
    [watchedIds, hiddenIds, bannedGenres, hiddenFranchiseKeys, skippedFranchiseKeys]
  );

  // Fetch from multiple sources and combine
  const loadPool = useCallback(async () => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    setLoading(true);

    try {
      const [topAnime, scoredAnime] = await Promise.all([
        fetchTopAnime(1),
        fetchTopScored(1),
      ]);

      const seen = new Set<number>();
      const combined: typeof topAnime = [];

      const all = [...topAnime, ...scoredAnime];
      for (const anime of all) {
        if (!seen.has(anime.id) && filterAnime(anime)) {
          seen.add(anime.id);
          combined.push(anime);
        }
      }

      if (combined.length > 0) {
        setAnimePool(combined);
      }
    } catch (err) {
      console.error('Failed to fetch anime:', err);
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [filterAnime, setAnimePool, setLoading]);

  // Load more when pool is exhausted
  const loadMore = useCallback(async () => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    setLoading(true);

    try {
      const [newScored, newPopular] = await Promise.all([
        fetchTopScored(),
        fetchByPopularity(),
      ]);

      const allNew = [...newScored, ...newPopular];
      const existingIds = new Set(animePool.map((a) => a.id));
      const filtered = allNew.filter(
        (a) => !existingIds.has(a.id) && filterAnime(a)
      );

      if (filtered.length > 0) {
        setAnimePool(filtered);
      }
    } catch (err) {
      console.error('Failed to fetch more anime:', err);
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [animePool, filterAnime, setAnimePool, setLoading]);

  // Initial load
  useEffect(() => {
    if (animePool.length === 0 && !currentAnime && !isLoading) {
      loadPool();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When pool is exhausted, load more
  useEffect(() => {
    if (poolIndex >= animePool.length - 1 && animePool.length > 0 && !isLoading) {
      loadMore();
    }
  }, [poolIndex, animePool.length, loadMore, isLoading]);

  // Set current anime when pool changes
  useEffect(() => {
    if (animePool.length > 0 && poolIndex < animePool.length && !currentAnime) {
      setCurrentAnime(animePool[poolIndex]);
    }
  }, [animePool, poolIndex, currentAnime, setCurrentAnime]);

  // Re-sort pool when preferences change
  useEffect(() => {
    if (animePool.length > 0) {
      sortPoolByPreferences();
    }
  }, [preferences, animePool.length, sortPoolByPreferences]);

  // Filter pool when genre bans change
  useEffect(() => {
    if (animePool.length > 0 && bannedGenres.length > 0) {
      const filtered = animePool.filter(filterAnime);
      if (filtered.length !== animePool.length) {
        // Re-filter the pool
        useAppStore.setState({ animePool: filtered, poolIndex: 0, currentAnime: filtered[0] || null });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bannedGenres]);

  return (
    <div className="bg-dark-gradient min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[var(--ctp-base)]/70 border-b border-[var(--ctp-surface0)]/50">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--ctp-mauve)]/20 border border-[var(--ctp-mauve)]/20 flex items-center justify-center text-base">
              &#x1F338;
            </div>
            <h1 className="text-base font-semibold text-[var(--ctp-text)] tracking-tight">
              Anime Picker
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--ctp-overlay1)]">
            <button
              onClick={() => setShowGenreBan(!showGenreBan)}
              className="px-2.5 py-1 rounded-lg bg-[var(--ctp-surface0)] hover:bg-[var(--ctp-surface1)] border border-[var(--ctp-surface1)] transition-colors"
            >
              {showGenreBan ? 'Close' : 'Ban Genres'}
            </button>
            <span className="hidden sm:inline text-[var(--ctp-overlay0)]">MAL</span>
            <button
              onClick={() => {
                resetPages();
                useAppStore.setState({ animePool: [], poolIndex: 0, currentAnime: null });
                loadPool();
              }}
              disabled={isLoading}
              className="px-2.5 py-1 rounded-lg bg-[var(--ctp-surface0)] hover:bg-[var(--ctp-surface1)] border border-[var(--ctp-surface1)] transition-colors disabled:opacity-30"
            >
              Refresh
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6 space-y-4">
        {/* Genre ban panel (collapsible) */}
        {showGenreBan && <GenreBan />}

        {/* Anime card */}
        <AnimePicker />

        {/* Action buttons */}
        <ActionButtons />

        {/* Preference sliders */}
        <PreferenceSliders />

        {/* Roulette */}
        <RouletteWheel />

        {/* List manager */}
        <ListManager />

        {/* Hash manager */}
        <HashManager />

        <div className="h-2" />
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--ctp-surface0)]/50 py-4 text-center">
        <p className="text-xs text-[var(--ctp-overlay0)]">
          Anime Picker &bull; All data stored locally in your browser
        </p>
      </footer>
    </div>
  );
}