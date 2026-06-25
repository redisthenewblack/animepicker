'use client';

import { useAppStore } from '@/lib/store';
import { createPortableState, exportStateToHash, importStateFromHash } from '@/lib/hash-utils';
import { useState, useCallback } from 'react';

export default function HashManager() {
  const { preferences, watchedAnime, hiddenAnime, selectedAnime, hiddenFranchiseKeys, resetAll } = useAppStore();
  const [hashInput, setHashInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleExport = useCallback(() => {
    const portable = createPortableState(preferences, watchedAnime, hiddenAnime, selectedAnime, hiddenFranchiseKeys);
    const hash = exportStateToHash(portable);
    navigator.clipboard
      .writeText(hash)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        setHashInput(hash);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
  }, [preferences, watchedAnime, hiddenAnime, selectedAnime, hiddenFranchiseKeys]);

  const handleImport = useCallback(() => {
    const result = importStateFromHash(hashInput);
    if (!result) {
      setImportStatus('error');
      setTimeout(() => setImportStatus('idle'), 3000);
      return;
    }

    useAppStore.getState().updatePreference('tone', result.p[0]);
    useAppStore.getState().updatePreference('pace', result.p[1]);
    useAppStore.getState().updatePreference('depth', result.p[2]);
    useAppStore.getState().updatePreference('length', result.p[3]);
    useAppStore.getState().updatePreference('niche', result.p[4]);

    // Restore franchise keys if available
    if (result.fk && result.fk.length > 0) {
      useAppStore.setState({ hiddenFranchiseKeys: result.fk });
    }

    setImportStatus('success');
    setHashInput('');
    setTimeout(() => setImportStatus('idle'), 3000);
  }, [hashInput]);

  const handleReset = useCallback(() => {
    if (confirm('Reset all data? This action cannot be undone.')) {
      resetAll();
    }
  }, [resetAll]);

  return (
    <div className="glass-card">
      <h3 className="text-lg font-semibold text-[var(--ctp-text)] mb-2">Data Transfer</h3>
      <p className="text-xs text-[var(--ctp-overlay1)] mb-4">
        Export your settings and lists as a hash to transfer to another device.
      </p>

      <div className="flex flex-col sm:flex-row gap-2">
        <button
          onClick={handleExport}
          className="flex-1 py-2.5 px-4 rounded-lg bg-[var(--ctp-surface0)] hover:bg-[var(--ctp-surface1)] border border-[var(--ctp-surface1)] text-sm text-[var(--ctp-text)] transition-colors flex items-center justify-center gap-2"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          {copied ? 'Copied!' : 'Export'}
        </button>

        <div className="flex-1 flex gap-2">
          <input
            type="text"
            value={hashInput}
            onChange={(e) => setHashInput(e.target.value)}
            placeholder="Paste hash..."
            className="flex-1 min-w-0 px-3 py-2.5 rounded-lg bg-[var(--ctp-surface0)] border border-[var(--ctp-surface1)] text-sm text-[var(--ctp-text)] placeholder:text-[var(--ctp-overlay0)] focus:outline-none focus:border-[var(--ctp-lavender)]/50 transition-colors"
          />
          <button
            onClick={handleImport}
            disabled={!hashInput.trim()}
            className="px-4 py-2.5 rounded-lg bg-[var(--ctp-surface0)] hover:bg-[var(--ctp-surface1)] border border-[var(--ctp-surface1)] text-sm text-[var(--ctp-text)] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Import
          </button>
        </div>
      </div>

      {importStatus === 'success' && (
        <p className="text-xs text-[var(--ctp-green)] mt-2 animate-fade-in">Settings imported!</p>
      )}
      {importStatus === 'error' && (
        <p className="text-xs text-[var(--ctp-red)] mt-2 animate-fade-in">Invalid hash format</p>
      )}

      <div className="mt-4 pt-3 border-t border-[var(--ctp-surface0)]/50">
        <button onClick={handleReset} className="text-xs text-[var(--ctp-overlay0)] hover:text-[var(--ctp-red)] transition-colors">
          Reset all data
        </button>
      </div>
    </div>
  );
}