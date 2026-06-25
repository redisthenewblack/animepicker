'use client';

import { useAppStore } from '@/lib/store';
import type { AnimeInfo } from '@/lib/anime-api';
import { useState } from 'react';

type Tab = 'watched' | 'hidden';

function AnimeListItem({
  anime,
  onRemove,
  onMove,
  moveLabel,
}: {
  anime: AnimeInfo;
  onRemove: () => void;
  onMove?: () => void;
  moveLabel?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[var(--ctp-surface0)]/30 hover:bg-[var(--ctp-surface0)]/60 group transition-colors">
      <img
        src={anime.poster}
        alt=""
        className="w-8 h-11 rounded object-cover flex-shrink-0"
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = 'none';
        }}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-[var(--ctp-text)]/80 truncate">{anime.title}</p>
        <p className="text-xs text-[var(--ctp-overlay0)]">
          {anime.score > 0 && <span>&#9733; {anime.score}</span>}
          {anime.episodes && <span className="ml-2">{anime.episodes} ep</span>}
        </p>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        {onMove && moveLabel && (
          <button
            onClick={onMove}
            className="p-1.5 rounded-md text-[var(--ctp-overlay0)] hover:text-[var(--ctp-yellow)] hover:bg-[var(--ctp-yellow)]/10 transition-colors"
            title={moveLabel}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        )}
        <button
          onClick={onRemove}
          className="p-1.5 rounded-md text-[var(--ctp-overlay0)] hover:text-[var(--ctp-red)] hover:bg-[var(--ctp-red)]/10 transition-colors"
          title="Remove from list (return to pool)"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <line x1="1" y1="1" x2="23" y2="23" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function ListManager() {
  const {
    watchedAnime,
    hiddenAnime,
    unwatch,
    unhide,
    moveToHidden,
    moveToWatched,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<Tab>('watched');

  const watchedCount = watchedAnime.length;
  const hiddenCount = hiddenAnime.length;

  if (watchedCount === 0 && hiddenCount === 0) return null;

  return (
    <div className="glass-card">
      <h3 className="text-lg font-semibold text-[var(--ctp-text)] mb-3">Manage Lists</h3>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg bg-[var(--ctp-surface0)]/30 mb-3">
        <button
          onClick={() => setActiveTab('watched')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'watched'
              ? 'bg-[var(--ctp-green)]/15 text-[var(--ctp-green)] border border-[var(--ctp-green)]/20'
              : 'text-[var(--ctp-overlay1)] hover:text-[var(--ctp-text)]/70'
          }`}
        >
          Watched
          {watchedCount > 0 && (
            <span className="ml-1.5 text-xs opacity-60">({watchedCount})</span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('hidden')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'hidden'
              ? 'bg-[var(--ctp-red)]/15 text-[var(--ctp-red)] border border-[var(--ctp-red)]/20'
              : 'text-[var(--ctp-overlay1)] hover:text-[var(--ctp-text)]/70'
          }`}
        >
          Hidden
          {hiddenCount > 0 && (
            <span className="ml-1.5 text-xs opacity-60">({hiddenCount})</span>
          )}
        </button>
      </div>

      {/* List */}
      {(activeTab === 'watched' ? watchedAnime : hiddenAnime).length === 0 ? (
        <p className="text-sm text-[var(--ctp-overlay0)] text-center py-6">
          {activeTab === 'watched' ? 'No watched anime yet' : 'No hidden anime yet'}
        </p>
      ) : (
        <div className="max-h-64 overflow-y-auto custom-scrollbar space-y-1.5">
          {activeTab === 'watched'
            ? watchedAnime.map((anime) => (
                <AnimeListItem
                  key={anime.id}
                  anime={anime}
                  onRemove={() => unwatch(anime.id)}
                  onMove={() => moveToHidden(anime.id)}
                  moveLabel="Move to hidden"
                />
              ))
            : hiddenAnime.map((anime) => (
                <AnimeListItem
                  key={anime.id}
                  anime={anime}
                  onRemove={() => unhide(anime.id)}
                  onMove={() => moveToWatched(anime.id)}
                  moveLabel="Move to watched"
                />
              ))}
        </div>
      )}

      {/* Hint */}
      <p className="text-[0.65rem] text-[var(--ctp-overlay0)] mt-3 text-center">
        {activeTab === 'watched'
          ? 'Eye icon removes from watched (returns to pool). Arrow moves to hidden.'
          : 'Eye icon unhides (returns to pool). Arrow moves to watched.'}
      </p>
    </div>
  );
}