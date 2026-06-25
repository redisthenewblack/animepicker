'use client';

import { useAppStore } from '@/lib/store';
import { ALL_KNOWN_GENRES } from '@/lib/preferences';
import { useMemo } from 'react';

export default function GenreBan() {
  const { bannedGenres, banGenre, unbanGenre, clearBannedGenres, currentAnime } = useAppStore();

  // Collect genres from all anime seen so far + known genres
  const allGenres = useMemo(() => {
    const seen = new Set<string>();
    // Include genres from current anime
    if (currentAnime) {
      currentAnime.genres.forEach((g) => seen.add(g));
      currentAnime.themes.forEach((t) => seen.add(t));
    }
    // Add all known genres from scoring system
    ALL_KNOWN_GENRES.forEach((g) => seen.add(g));
    return [...seen].sort();
  }, [currentAnime]);

  if (bannedGenres.length === 0) return null;

  return (
    <div className="glass-card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-[var(--ctp-text)]">
          Banned Genres
          <span className="ml-2 text-xs text-[var(--ctp-overlay0)] font-normal">
            ({bannedGenres.length})
          </span>
        </h3>
        <button
          onClick={clearBannedGenres}
          className="text-xs text-[var(--ctp-overlay0)] hover:text-[var(--ctp-peach)] transition-colors"
        >
          Reset all
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {allGenres.map((genre) => {
          const isBanned = bannedGenres.includes(genre);
          return (
            <button
              key={genre}
              onClick={() => (isBanned ? unbanGenre(genre) : banGenre(genre))}
              className={`genre-ban-chip ${isBanned ? 'banned' : 'unbanned'}`}
            >
              {isBanned && (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                </svg>
              )}
              {genre}
            </button>
          );
        })}
      </div>

      <p className="text-[0.65rem] text-[var(--ctp-overlay0)] mt-2">
        Click to toggle. Banned genres are filtered from the feed. Session only.
      </p>
    </div>
  );
}