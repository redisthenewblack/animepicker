// Genre-to-preference-score mappings
// Each genre is scored on 3 axes: tone, pace, depth
// Niche is computed from member count separately
// Length is computed from episode count separately
// Scores range from -50 to +50

const GENRE_SCORES: Record<string, { tone: number; pace: number; depth: number }> = {
  // Tone: Dark (-50) <-> Cheerful (+50)
  // Pace: Relaxed (-50) <-> Dynamic (+50)
  // Depth: Light (-50) <-> Deep (+50)
  Action:           { tone: 0,   pace: 42,  depth: -8 },
  Adventure:        { tone: 5,   pace: 32,  depth: -3 },
  'Award-Winning':  { tone: 0,   pace: 0,   depth: 30 },
  Comedy:           { tone: 38,  pace: 8,   depth: -28 },
  Drama:            { tone: -12, pace: -8,  depth: 32 },
  Fantasy:          { tone: 5,   pace: 18,  depth: 12 },
  Horror:           { tone: -42, pace: 15,  depth: 22 },
  Mystery:          { tone: -18, pace: -12, depth: 35 },
  Psychological:    { tone: -38, pace: -22, depth: 45 },
  Romance:          { tone: 12,  pace: -18, depth: 12 },
  'Sci-Fi':         { tone: -8,  pace: 12,  depth: 28 },
  'Slice of Life':  { tone: 22,  pace: -38, depth: 8 },
  Sports:           { tone: 15,  pace: 35,  depth: -12 },
  Supernatural:     { tone: -12, pace: 10,  depth: 15 },
  Thriller:         { tone: -32, pace: 25,  depth: 22 },
  Ecchi:            { tone: 15,  pace: 0,   depth: -42 },
  Harem:            { tone: 10,  pace: -5,  depth: -38 },
  Mecha:            { tone: -5,  pace: 32,  depth: 8 },
  Music:            { tone: 18,  pace: -8,  depth: 5 },
  School:           { tone: 18,  pace: -8,  depth: -8 },
  Shoujo:           { tone: 15,  pace: -12, depth: -5 },
  Shounen:          { tone: 8,   pace: 28,  depth: -12 },
  Seinen:           { tone: -12, pace: -8,  depth: 28 },
  Josei:            { tone: -5,  pace: -18, depth: 22 },
  Parody:           { tone: 42,  pace: 12,  depth: -32 },
  'Boys Love':      { tone: 5,   pace: -15, depth: 10 },
  'Girls Love':     { tone: 5,   pace: -15, depth: 10 },
  Gourmet:          { tone: 25,  pace: -5,  depth: -5 },
  Erotica:          { tone: 0,   pace: 0,   depth: -45 },
  Hentai:           { tone: 0,   pace: 0,   depth: -50 },
  'Avant Garde':    { tone: -20, pace: -30, depth: 40 },
};

const THEME_SCORES: Record<string, { tone: number; pace: number; depth: number }> = {
  'CGDCT':              { tone: 35,  pace: -30, depth: -25 },
  'Childcare':          { tone: 30,  pace: -20, depth: -10 },
  'Combat Sports':      { tone: -5,  pace: 40,  depth: 0 },
  'Crossdressing':      { tone: 15,  pace: 0,   depth: -10 },
  'Cultivation':        { tone: -10, pace: 30,  depth: 5 },
  'Cyberpunk':          { tone: -30, pace: 20,  depth: 30 },
  'Daily Life':         { tone: 30,  pace: -35, depth: -5 },
  'Delinquents':        { tone: -15, pace: 25,  depth: -5 },
  'Detective':          { tone: -20, pace: -5,  depth: 35 },
  'Dystopia':           { tone: -40, pace: 15,  depth: 35 },
  'Ecchi':              { tone: 15,  pace: 0,   depth: -42 },
  'Educational':        { tone: 15,  pace: -20, depth: 10 },
  'Gag Humor':          { tone: 45,  pace: 15,  depth: -35 },
  'Gore':               { tone: -45, pace: 20,  depth: 10 },
  'Gyaru':              { tone: 20,  pace: 0,   depth: -20 },
  'Harem':              { tone: 10,  pace: -5,  depth: -38 },
  'Historical':         { tone: -5,  pace: 0,   depth: 20 },
  'Horror':             { tone: -42, pace: 15,  depth: 22 },
  'Idols (Female)':     { tone: 35,  pace: 10,  depth: -15 },
  'Idols (Male)':       { tone: 30,  pace: 10,  depth: -12 },
  'Isekai':             { tone: 10,  pace: 25,  depth: -15 },
  'Iyashikei':          { tone: 38,  pace: -42, depth: 15 },
  'Love Polygon':       { tone: 5,   pace: -5,  depth: 5 },
  'Magical Sex Shift':  { tone: 20,  pace: 5,   depth: -10 },
  'Martial Arts':       { tone: -5,  pace: 35,  depth: 5 },
  'Mecha':              { tone: -5,  pace: 32,  depth: 8 },
  'Medical':            { tone: -10, pace: -5,  depth: 25 },
  'Military':           { tone: -25, pace: 30,  depth: 20 },
  'Music':              { tone: 18,  pace: -8,  depth: 5 },
  'Mythology':          { tone: -10, pace: 15,  depth: 20 },
  'Otaku Culture':      { tone: 25,  pace: -5,  depth: -15 },
  'Parody':             { tone: 42,  pace: 12,  depth: -32 },
  'Pets':               { tone: 30,  pace: -20, depth: -10 },
  'Philosophical':      { tone: -25, pace: -30, depth: 45 },
  'Post-Apocalyptic':   { tone: -38, pace: 15,  depth: 30 },
  'Psychological':      { tone: -38, pace: -22, depth: 45 },
  'Reincarnation':      { tone: 5,   pace: 20,  depth: -8 },
  'Robots':             { tone: -5,  pace: 30,  depth: 10 },
  'Rural':              { tone: 20,  pace: -30, depth: 5 },
  'Samurai':            { tone: -10, pace: 25,  depth: 15 },
  'School':             { tone: 18,  pace: -8,  depth: -8 },
  'Space':              { tone: -10, pace: 15,  depth: 25 },
  'Survival':           { tone: -35, pace: 30,  depth: 20 },
  'Team Sports':        { tone: 15,  pace: 35,  depth: -10 },
  'Time Travel':        { tone: -15, pace: 10,  depth: 35 },
  'Video Game':         { tone: 5,   pace: 25,  depth: -5 },
  'Visual Arts':        { tone: 10,  pace: -20, depth: 20 },
  'Workplace':          { tone: 0,   pace: -15, depth: 10 },
  'Zombies':            { tone: -40, pace: 25,  depth: 5 },
};

export interface PrefScores {
  tone: number;
  pace: number;
  depth: number;
  length: number;
  niche: number;
}

export function computeNicheScore(members: number | null): number {
  if (!members || members <= 0) return 0;
  if (members >= 1000000) return -50;
  if (members >= 500000) return -35;
  if (members >= 200000) return -15;
  if (members >= 100000) return 0;
  if (members >= 50000) return 15;
  if (members >= 20000) return 30;
  return 50;
}

export function computePrefScores(
  genres: string[],
  themes: string[],
  episodes: number | null,
  members: number | null
): PrefScores {
  let toneSum = 0;
  let paceSum = 0;
  let depthSum = 0;
  let count = 0;

  const allTags = [...genres, ...themes];

  for (const tag of allTags) {
    const genreScore = GENRE_SCORES[tag];
    const themeScore = THEME_SCORES[tag];
    const score = genreScore || themeScore;
    if (score) {
      toneSum += score.tone;
      paceSum += score.pace;
      depthSum += score.depth;
      count++;
    }
  }

  if (count > 0) {
    toneSum = Math.round(toneSum / count);
    paceSum = Math.round(paceSum / count);
    depthSum = Math.round(depthSum / count);
  }

  // Length score based on episode count
  let lengthScore = 0;
  if (episodes != null && episodes > 0) {
    if (episodes <= 12) lengthScore = -42;
    else if (episodes <= 24) lengthScore = -12;
    else if (episodes <= 50) lengthScore = 15;
    else lengthScore = 42;
  }

  return {
    tone: clamp(toneSum),
    pace: clamp(paceSum),
    depth: clamp(depthSum),
    length: clamp(lengthScore),
    niche: clamp(computeNicheScore(members)),
  };
}

function clamp(v: number): number {
  return Math.max(-50, Math.min(50, v));
}

export function calculateWeight(
  animePrefScores: PrefScores,
  userPrefs: { tone: number; pace: number; depth: number; length: number; niche: number }
): number {
  const dist =
    Math.abs(animePrefScores.tone - userPrefs.tone) +
    Math.abs(animePrefScores.pace - userPrefs.pace) +
    Math.abs(animePrefScores.depth - userPrefs.depth) +
    Math.abs(animePrefScores.length - userPrefs.length) +
    Math.abs(animePrefScores.niche - userPrefs.niche);

  // Max distance = 250 (5 axes * 50), min = 0
  // Weight: 10 (worst match) to 100 (perfect match)
  return Math.round(100 - (dist / 250) * 90 + 10);
}

/**
 * Adapt user preferences toward an anime's preference scores.
 * This makes the system learn from user actions.
 * @param current - current user preferences
 * @param target - anime's preference scores to nudge toward
 * @param strength - how strongly to nudge (0.0-0.1 recommended)
 */
export function adaptPreferences(
  current: { tone: number; pace: number; depth: number; length: number; niche: number },
  target: PrefScores,
  strength: number
): { tone: number; pace: number; depth: number; length: number; niche: number } {
  return {
    tone: clamp(Math.round(current.tone + (target.tone - current.tone) * strength)),
    pace: clamp(Math.round(current.pace + (target.pace - current.pace) * strength)),
    depth: clamp(Math.round(current.depth + (target.depth - current.depth) * strength)),
    length: clamp(Math.round(current.length + (target.length - current.length) * strength)),
    niche: clamp(Math.round(current.niche + (target.niche - current.niche) * strength)),
  };
}

// Export GENRE_SCORES keys for genre ban UI
export const ALL_KNOWN_GENRES = [...new Set([...Object.keys(GENRE_SCORES), ...Object.keys(THEME_SCORES)])].sort();