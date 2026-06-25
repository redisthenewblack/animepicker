import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { calculateWeight, adaptPreferences } from './preferences';
import { getFranchiseKey, isSameFranchise } from './anime-api';
import type { AnimeInfo } from './anime-api';

export interface Preferences {
  tone: number;
  pace: number;
  depth: number;
  length: number;
  niche: number;
}

interface AppState {
  // Current anime being displayed
  currentAnime: AnimeInfo | null;

  // Pool of anime for cycling (sorted by preference match)
  animePool: AnimeInfo[];
  poolIndex: number;

  // User collections
  selectedAnime: AnimeInfo[];
  watchedAnime: AnimeInfo[];
  hiddenAnime: AnimeInfo[];

  // User preferences
  preferences: Preferences;

  // Genre banning (session-only, not persisted)
  bannedGenres: string[];

  // Franchise keys for hide/skip
  hiddenFranchiseKeys: string[];
  skippedFranchiseKeys: string[];

  // Roulette state
  isSpinning: boolean;
  rouletteResult: AnimeInfo | null;
  rouletteEqualWeights: boolean;

  // Loading state
  isLoading: boolean;

  // Actions
  setCurrentAnime: (anime: AnimeInfo | null) => void;
  setAnimePool: (pool: AnimeInfo[]) => void;
  sortPoolByPreferences: () => void;
  advancePoolIndex: () => void;
  addToSelection: () => void;
  markWatched: () => void;
  hideAnime: () => void;
  skipCurrent: () => void;
  unwatch: (id: number) => void;
  unhide: (id: number) => void;
  moveToHidden: (id: number) => void;
  moveToWatched: (id: number) => void;
  updatePreference: (key: keyof Preferences, value: number) => void;
  banGenre: (genre: string) => void;
  unbanGenre: (genre: string) => void;
  clearBannedGenres: () => void;
  setSpinning: (v: boolean) => void;
  setRouletteResult: (anime: AnimeInfo | null) => void;
  setRouletteEqualWeights: (v: boolean) => void;
  removeFromSelection: (id: number) => void;
  clearSelection: () => void;
  setLoading: (v: boolean) => void;
  resetAll: () => void;
}

const DEFAULT_PREFERENCES: Preferences = {
  tone: 0,
  pace: 0,
  depth: 0,
  length: 0,
  niche: 0,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentAnime: null,
      animePool: [],
      poolIndex: 0,
      selectedAnime: [],
      watchedAnime: [],
      hiddenAnime: [],
      preferences: { ...DEFAULT_PREFERENCES },
      bannedGenres: [],
      hiddenFranchiseKeys: [],
      skippedFranchiseKeys: [],
      isSpinning: false,
      rouletteResult: null,
      rouletteEqualWeights: false,
      isLoading: false,

      setCurrentAnime: (anime) => set({ currentAnime: anime }),

      setAnimePool: (pool) => {
        const { preferences } = get();
        const scored = pool.map((anime) => ({
          anime,
          match: calculateWeight(anime.prefScores, preferences),
        }));
        scored.sort((a, b) => b.match - a.match);
        set({ animePool: scored.map((s) => s.anime), poolIndex: 0, currentAnime: null });
      },

      sortPoolByPreferences: () => {
        const { animePool, preferences, poolIndex, currentAnime } = get();
        if (animePool.length === 0) return;

        const scored = animePool.map((anime) => ({
          anime,
          match: calculateWeight(anime.prefScores, preferences),
        }));
        scored.sort((a, b) => b.match - a.match);

        // Find where the current anime ended up after sorting
        let newIndex = 0;
        if (currentAnime) {
          const found = scored.findIndex((s) => s.anime.id === currentAnime.id);
          if (found >= 0) newIndex = found;
        }

        set({ animePool: scored.map((s) => s.anime), poolIndex: newIndex });
      },

      advancePoolIndex: () => {
        const { poolIndex, animePool } = get();
        const next = poolIndex + 1;
        if (next < animePool.length) {
          set({ poolIndex: next, currentAnime: animePool[next], rouletteResult: null });
        }
      },

      addToSelection: () => {
        const { currentAnime, selectedAnime, preferences } = get();
        if (!currentAnime) return;
        if (selectedAnime.some((a) => a.id === currentAnime.id)) return;

        // Adapt preferences toward selected anime
        const adapted = adaptPreferences(preferences, currentAnime.prefScores, 0.04);

        set({
          selectedAnime: [...selectedAnime, currentAnime],
          preferences: adapted,
        });
        get().advancePoolIndex();
      },

      markWatched: () => {
        const { currentAnime, watchedAnime, preferences } = get();
        if (!currentAnime) return;
        if (!watchedAnime.some((a) => a.id === currentAnime.id)) {
          // Adapt preferences toward watched anime (weaker signal)
          const adapted = adaptPreferences(preferences, currentAnime.prefScores, 0.02);
          set({
            watchedAnime: [...watchedAnime, currentAnime],
            preferences: adapted,
          });
        }
        get().advancePoolIndex();
      },

      hideAnime: () => {
        const { currentAnime, hiddenAnime, animePool, hiddenFranchiseKeys } = get();
        if (!currentAnime) return;

        const franchiseKey = getFranchiseKey(currentAnime.title);
        const newHidden = [...hiddenAnime];
        const newKeys = [...hiddenFranchiseKeys];

        // Add all franchise members from the pool to hidden
        if (franchiseKey) {
          for (const anime of animePool) {
            if (anime.id !== currentAnime.id && !newHidden.some((h) => h.id === anime.id)) {
              if (isSameFranchise(currentAnime.title, anime.title)) {
                newHidden.push(anime);
              }
            }
          }
          if (!newKeys.includes(franchiseKey)) {
            newKeys.push(franchiseKey);
          }
        }

        if (!newHidden.some((a) => a.id === currentAnime.id)) {
          newHidden.push(currentAnime);
        }

        set({ hiddenAnime: newHidden, hiddenFranchiseKeys: newKeys });
        get().advancePoolIndex();
      },

      skipCurrent: () => {
        const { currentAnime, animePool, skippedFranchiseKeys } = get();
        if (!currentAnime) return;

        const franchiseKey = getFranchiseKey(currentAnime.title);
        const newKeys = [...skippedFranchiseKeys];

        if (franchiseKey) {
          // Remove all franchise members from pool
          const filtered = animePool.filter(
            (anime) => !isSameFranchise(currentAnime.title, anime.title)
          );
          if (!newKeys.includes(franchiseKey)) {
            newKeys.push(franchiseKey);
          }
          const newIndex = Math.min(0, Math.max(0, filtered.length - 1));
          set({
            animePool: filtered,
            skippedFranchiseKeys: newKeys,
            poolIndex: 0,
            currentAnime: filtered.length > 0 ? filtered[0] : null,
            rouletteResult: null,
          });
        } else {
          get().advancePoolIndex();
        }
      },

      unwatch: (id) =>
        set((s) => ({
          watchedAnime: s.watchedAnime.filter((a) => a.id !== id),
        })),

      unhide: (id) =>
        set((s) => ({
          hiddenAnime: s.hiddenAnime.filter((a) => a.id !== id),
        })),

      moveToHidden: (id) => {
        const { watchedAnime, hiddenAnime } = get();
        const anime = watchedAnime.find((a) => a.id === id);
        if (!anime) return;
        set({
          watchedAnime: watchedAnime.filter((a) => a.id !== id),
          hiddenAnime: [...hiddenAnime, anime],
        });
      },

      moveToWatched: (id) => {
        const { watchedAnime, hiddenAnime } = get();
        const anime = hiddenAnime.find((a) => a.id === id);
        if (!anime) return;
        set({
          hiddenAnime: hiddenAnime.filter((a) => a.id !== id),
          watchedAnime: [...watchedAnime, anime],
        });
      },

      updatePreference: (key, value) =>
        set((s) => ({
          preferences: { ...s.preferences, [key]: value },
        })),

      banGenre: (genre) =>
        set((s) => ({
          bannedGenres: s.bannedGenres.includes(genre)
            ? s.bannedGenres
            : [...s.bannedGenres, genre],
        })),

      unbanGenre: (genre) =>
        set((s) => ({
          bannedGenres: s.bannedGenres.filter((g) => g !== genre),
        })),

      clearBannedGenres: () => set({ bannedGenres: [] }),

      setSpinning: (v) => set({ isSpinning: v }),
      setRouletteResult: (anime) => set({ rouletteResult: anime }),
      setRouletteEqualWeights: (v) => set({ rouletteEqualWeights: v }),
      removeFromSelection: (id) =>
        set((s) => ({
          selectedAnime: s.selectedAnime.filter((a) => a.id !== id),
        })),
      clearSelection: () => set({ selectedAnime: [], rouletteResult: null }),
      setLoading: (v) => set({ isLoading: v }),
      resetAll: () =>
        set({
          currentAnime: null,
          animePool: [],
          poolIndex: 0,
          selectedAnime: [],
          watchedAnime: [],
          hiddenAnime: [],
          preferences: { ...DEFAULT_PREFERENCES },
          bannedGenres: [],
          hiddenFranchiseKeys: [],
          skippedFranchiseKeys: [],
          isSpinning: false,
          rouletteResult: null,
          rouletteEqualWeights: false,
        }),
    }),
    {
      name: 'anime-picker-v3',
      partialize: (state) => ({
        selectedAnime: state.selectedAnime,
        watchedAnime: state.watchedAnime,
        hiddenAnime: state.hiddenAnime,
        preferences: state.preferences,
        hiddenFranchiseKeys: state.hiddenFranchiseKeys,
      }),
    }
  )
);