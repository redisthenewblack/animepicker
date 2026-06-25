// Hash export/import for porting settings between devices (version 3)
// Serializes preferences, watched IDs, hidden IDs, selected anime IDs, and hidden franchise keys

export interface PortableState {
  v: number; // version
  p: [number, number, number, number, number]; // 5 preferences: [tone, pace, depth, length, niche]
  w: number[]; // watched IDs
  h: number[]; // hidden IDs
  s: number[]; // selected anime IDs (for refetching)
  fk: string[]; // hidden franchise keys (v3+)
}

export function exportStateToHash(state: PortableState): string {
  const json = JSON.stringify(state);
  const encoded = btoa(unescape(encodeURIComponent(json)));
  return encoded;
}

export function importStateFromHash(hash: string): PortableState | null {
  try {
    const trimmed = hash.trim();
    const decoded = decodeURIComponent(escape(atob(trimmed)));
    const parsed = JSON.parse(decoded) as PortableState;

    // Support v1 (4 prefs), v2 (5 prefs), v3 (5 prefs + franchise keys)
    if (parsed.v === 1) {
      if (
        !Array.isArray(parsed.p) ||
        parsed.p.length !== 4 ||
        parsed.p.some((v) => typeof v !== 'number' || v < -50 || v > 50)
      ) return null;
      parsed.v = 3;
      parsed.p = [parsed.p[0], parsed.p[1], parsed.p[2], parsed.p[3], 0];
      parsed.fk = parsed.fk || [];
    } else if (parsed.v === 2) {
      if (
        !Array.isArray(parsed.p) ||
        parsed.p.length !== 5 ||
        parsed.p.some((v) => typeof v !== 'number' || v < -50 || v > 50)
      ) return null;
      parsed.v = 3;
      parsed.fk = parsed.fk || [];
    } else if (parsed.v === 3) {
      if (
        !Array.isArray(parsed.p) ||
        parsed.p.length !== 5 ||
        parsed.p.some((v) => typeof v !== 'number' || v < -50 || v > 50)
      ) return null;
    } else {
      return null;
    }

    if (!Array.isArray(parsed.w) || !Array.isArray(parsed.h) || !Array.isArray(parsed.s)) {
      return null;
    }
    if (!Array.isArray(parsed.fk)) parsed.fk = [];
    return parsed;
  } catch {
    return null;
  }
}

export function createPortableState(
  preferences: { tone: number; pace: number; depth: number; length: number; niche: number },
  watchedAnime: { id: number }[],
  hiddenAnime: { id: number }[],
  selectedAnime: { id: number }[],
  hiddenFranchiseKeys: string[]
): PortableState {
  return {
    v: 3,
    p: [preferences.tone, preferences.pace, preferences.depth, preferences.length, preferences.niche],
    w: watchedAnime.map((a) => a.id),
    h: hiddenAnime.map((a) => a.id),
    s: selectedAnime.map((a) => a.id),
    fk: hiddenFranchiseKeys,
  };
}