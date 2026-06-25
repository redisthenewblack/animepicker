'use client';

import { useAppStore } from '@/lib/store';
import { useState, useCallback } from 'react';

export default function ActionButtons() {
  const {
    currentAnime,
    addToSelection,
    markWatched,
    hideAnime,
    skipCurrent,
    selectedAnime,
  } = useAppStore();
  const [showToast, setShowToast] = useState<string | null>(null);

  const showToastMsg = useCallback((msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 1800);
  }, []);

  const handleAdd = () => {
    if (!currentAnime) return;
    const alreadyAdded = selectedAnime.some((a) => a.id === currentAnime.id);
    if (alreadyAdded) {
      showToastMsg('Already in selection');
      return;
    }
    addToSelection();
    showToastMsg('Added to selection');
  };

  const handleWatched = () => {
    if (!currentAnime) return;
    markWatched();
    showToastMsg('Marked as watched');
  };

  const handleHide = () => {
    if (!currentAnime) return;
    hideAnime();
    showToastMsg('Hidden (all seasons)');
  };

  const handleSkip = () => {
    if (!currentAnime) return;
    skipCurrent();
    showToastMsg('Skipped (all seasons)');
  };

  const disabled = !currentAnime;

  return (
    <div className="relative">
      {/* D-pad style layout */}
      <div className="flex items-center justify-center gap-3 py-2">
        {/* Left: Watched */}
        <button
          onClick={handleWatched}
          disabled={disabled}
          className="action-btn action-btn-watched"
          title="Mark as watched (also hides all seasons)"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
            <line x1="1" y1="1" x2="23" y2="23" strokeWidth="2.5" />
          </svg>
        </button>

        {/* Down: Skip */}
        <button
          onClick={handleSkip}
          disabled={disabled}
          className="action-btn action-btn-skip"
          title="Skip (also skips all seasons)"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="5 4 15 12 5 20 5 4" />
            <line x1="19" y1="5" x2="19" y2="19" />
          </svg>
        </button>

        {/* Center: Add to Selection (bigger, prominent) */}
        <button
          onClick={handleAdd}
          disabled={disabled}
          className="action-btn action-btn-add"
          title="Add to selection"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
        </button>

        {/* Down2: nothing (balance) or another skip visual */}

        {/* Right: Hide */}
        <button
          onClick={handleHide}
          disabled={disabled}
          className="action-btn action-btn-hide"
          title="Don&apos;t show (also hides all seasons)"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
          </svg>
        </button>
      </div>

      {/* Labels under buttons */}
      <div className="flex items-center justify-center gap-3 -mt-1">
        <span className="w-14 text-center text-[0.6rem] text-[var(--ctp-overlay1)]">Watched</span>
        <span className="w-14 text-center text-[0.6rem] text-[var(--ctp-overlay1)]">Skip</span>
        <span className="w-16 text-center text-[0.6rem] text-[var(--ctp-lavender)]">Add</span>
        <span className="w-14 text-center text-[0.6rem] text-[var(--ctp-overlay1)]" />
        <span className="w-14 text-center text-[0.6rem] text-[var(--ctp-overlay1)]">Hide</span>
      </div>

      {/* Toast */}
      {showToast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-[var(--ctp-surface0)]/90 backdrop-blur-xl border border-[var(--ctp-surface1)] text-sm text-[var(--ctp-text)] animate-fade-in shadow-lg">
          {showToast}
        </div>
      )}
    </div>
  );
}