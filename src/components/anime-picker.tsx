'use client';

import { useAppStore } from '@/lib/store';
import { calculateWeight } from '@/lib/preferences';
import { Skeleton } from '@/components/ui/skeleton';

export default function AnimePicker() {
  const { currentAnime, isLoading, watchedAnime, preferences } = useAppStore();

  if (isLoading) {
    return (
      <div className="poster-card">
        <Skeleton className="w-full h-full absolute inset-0 rounded-2xl" />
      </div>
    );
  }

  if (!currentAnime) {
    return (
      <div className="glass-card flex flex-col items-center justify-center py-16 text-center">
        <div className="text-4xl mb-4 opacity-30">&#x2728;</div>
        <p className="text-[var(--ctp-subtext1)] text-lg">Loading anime...</p>
        <p className="text-[var(--ctp-overlay1)] text-sm mt-1">
          If nothing appears, use the skip button below
        </p>
      </div>
    );
  }

  const isWatched = watchedAnime.some((a) => a.id === currentAnime.id);
  const matchScore = calculateWeight(currentAnime.prefScores, preferences);

  // Match color using Catppuccin colors
  const getMatchColor = () => {
    if (matchScore >= 80) return 'var(--ctp-green)';
    if (matchScore >= 60) return 'var(--ctp-yellow)';
    if (matchScore >= 40) return 'var(--ctp-peach)';
    return 'var(--ctp-red)';
  };

  const formatMembers = (n: number) => {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
    return String(n);
  };

  return (
    <div className="poster-card">
      {/* Poster image */}
      <img
        src={currentAnime.poster}
        alt={currentAnime.title}
        className="object-cover object-top"
        onError={(e) => {
          (e.target as HTMLImageElement).src =
            'data:image/svg+xml,' +
            encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" fill="#181825"><rect width="800" height="450"/><text x="400" y="225" text-anchor="middle" fill="#585b70" font-size="20">No Image</text></svg>'
            );
        }}
      />

      {/* Dark gradient overlay */}
      <div className="poster-overlay" />

      {/* Content over poster */}
      <div className="poster-content">
        {/* Top bar: MAL link + match score */}
        <div className="absolute top-0 left-0 right-0 z-10 p-3 flex items-start justify-between">
          <a
            href={`https://myanimelist.net/anime/${currentAnime.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-lg bg-[var(--ctp-crust)]/70 backdrop-blur-md border border-[var(--ctp-surface0)]/60 text-xs text-[var(--ctp-blue)] hover:text-[var(--ctp-sapphire)] transition-colors flex items-center gap-1.5"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            MAL
          </a>

          {/* Match % with tooltip */}
          <div className="tooltip-trigger px-2.5 py-1.5 rounded-lg bg-[var(--ctp-crust)]/70 backdrop-blur-md border border-[var(--ctp-surface0)]/60">
            <span className="text-sm font-bold" style={{ color: getMatchColor() }}>
              {matchScore}%
            </span>
            <div className="tooltip-content" style={{ right: 0, left: 'auto', transform: 'none' }}>
              <strong>Preference Match</strong><br />
              How well this anime matches your current preference sliders.<br />
              Based on tone, pace, depth, length &amp; niche.
            </div>
          </div>
        </div>

        {/* Watched badge */}
        {isWatched && (
          <div className="absolute top-14 left-3 z-10 px-2 py-0.5 bg-[var(--ctp-green)]/80 backdrop-blur-sm rounded-md text-xs font-medium text-[var(--ctp-crust)]">
            Watched
          </div>
        )}

        {/* Bottom info section */}
        <div className="space-y-2.5">
          {/* Title */}
          <h2 className="text-xl md:text-2xl font-bold text-[var(--ctp-text)] leading-tight drop-shadow-lg">
            {currentAnime.title}
          </h2>

          {currentAnime.titleJapanese && (
            <p className="text-[var(--ctp-overlay1)] text-sm">
              {currentAnime.titleJapanese}
            </p>
          )}

          {/* Meta info */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--ctp-subtext1)]">
            {currentAnime.score > 0 && (
              <span className="flex items-center gap-1">
                <span style={{ color: 'var(--ctp-yellow)' }}>&#9733;</span>
                <span>{currentAnime.score}</span>
              </span>
            )}
            {currentAnime.episodes && <span>{currentAnime.episodes} ep</span>}
            {currentAnime.type && <span>{currentAnime.type}</span>}
            {currentAnime.year && <span>{currentAnime.year}</span>}
            <span className="tooltip-trigger inline-flex items-center gap-1 text-[var(--ctp-overlay1)]">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <span>{formatMembers(currentAnime.members)}</span>
              <div className="tooltip-content" style={{ left: '50%', transform: 'translateX(-50%)' }}>
                Number of MAL users who have this anime in their list
              </div>
            </span>
            {currentAnime.status && (
              <span className="text-xs opacity-70">{currentAnime.status}</span>
            )}
          </div>

          {/* Genres & Themes */}
          <div className="flex flex-wrap gap-1.5">
            {currentAnime.genres.map((g) => (
              <span key={g} className="genre-badge">
                {g}
              </span>
            ))}
            {currentAnime.themes.map((t) => (
              <span key={t} className="genre-badge theme">
                {t}
              </span>
            ))}
          </div>

          {/* Synopsis */}
          <p className="text-sm text-[var(--ctp-subtext1)]/90 leading-relaxed line-clamp-3">
            {currentAnime.synopsis}
          </p>

          {/* Studios + Rating */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--ctp-overlay1)]">
            {currentAnime.studios.length > 0 && (
              <span>{currentAnime.studios.join(', ')}</span>
            )}
            {currentAnime.rating && currentAnime.rating !== 'Unknown' && (
              <span>{currentAnime.rating}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}