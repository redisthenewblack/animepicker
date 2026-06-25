import { computePrefScores } from './preferences';

export interface AnimeInfo {
  id: number;
  title: string;
  titleJapanese?: string;
  poster: string;
  synopsis: string;
  genres: string[];
  themes: string[];
  score: number;
  episodes: number | null;
  year: number | null;
  studios: string[];
  status: string;
  type: string;
  rating: string;
  members: number;
  prefScores: {
    tone: number;
    pace: number;
    depth: number;
    length: number;
    niche: number;
  };
}

// Jikan API rate limiter (3 req/sec)
let lastRequestTime = 0;
const RATE_LIMIT_MS = 420;

async function jikanFetch<T>(url: string): Promise<T> {
  const now = Date.now();
  const wait = RATE_LIMIT_MS - (now - lastRequestTime);
  if (wait > 0) {
    await new Promise((r) => setTimeout(r, wait));
  }
  lastRequestTime = Date.now();

  const res = await fetch(url);
  if (res.status === 429) {
    await new Promise((r) => setTimeout(r, 1200));
    return jikanFetch<T>(url);
  }
  if (!res.ok) throw new Error(`Jikan API error: ${res.status}`);
  return res.json();
}

interface JikanAnime {
  mal_id: number;
  title: string;
  title_japanese?: string;
  images: {
    jpg: {
      image_url?: string;
      large_image_url?: string;
    };
    webp?: {
      image_url?: string;
      large_image_url?: string;
    };
  };
  synopsis: string | null;
  genres: { mal_id: number; name: string }[];
  themes: { mal_id: number; name: string }[];
  score: number | null;
  episodes: number | null;
  year: number | null;
  members: number;
  studios: { mal_id: number; name: string }[];
  status: string;
  type: string;
  rating: string | null;
}

interface JikanResponse {
  data: JikanAnime[];
  pagination: {
    last_visible_page: number;
    has_next_page: boolean;
  };
}

function mapAnime(a: JikanAnime): AnimeInfo {
  const genres = a.genres.map((g) => g.name);
  const themes = a.themes.map((t) => t.name);
  const prefScores = computePrefScores(genres, themes, a.episodes, a.members);

  return {
    id: a.mal_id,
    title: a.title,
    titleJapanese: a.title_japanese || undefined,
    poster: a.images.jpg?.large_image_url || a.images.jpg?.image_url || a.images.webp?.large_image_url || a.images.webp?.image_url || '',
    synopsis: a.synopsis || 'No description available.',
    genres,
    themes,
    score: a.score || 0,
    episodes: a.episodes,
    year: a.year,
    studios: a.studios.map((s) => s.name),
    status: a.status,
    type: a.type || 'TV',
    rating: a.rating || 'Unknown',
    members: a.members || 0,
    prefScores,
  };
}

let currentTopPage = 1;
let currentScoredPage = 1;

export async function fetchTopAnime(page?: number): Promise<AnimeInfo[]> {
  if (page !== undefined) currentTopPage = page;
  const url = `https://api.jikan.moe/v4/top/anime?page=${currentTopPage}&limit=25&sfw=true`;
  const data = await jikanFetch<JikanResponse>(url);
  if (data.pagination.has_next_page) currentTopPage++;
  return data.data.map(mapAnime);
}

export async function fetchTopScored(page?: number): Promise<AnimeInfo[]> {
  if (page !== undefined) currentScoredPage = page;
  const url = `https://api.jikan.moe/v4/anime?order_by=score&sort=desc&min_score=7.5&limit=25&page=${currentScoredPage}&sfw=true`;
  const data = await jikanFetch<JikanResponse>(url);
  if (data.pagination.has_next_page) currentScoredPage++;
  return data.data.map(mapAnime);
}

export async function fetchByPopularity(page?: number): Promise<AnimeInfo[]> {
  const p = page || 1;
  const url = `https://api.jikan.moe/v4/anime?order_by=members&sort=desc&limit=25&page=${p}&sfw=true`;
  const data = await jikanFetch<JikanResponse>(url);
  return data.data.map(mapAnime);
}

export async function fetchSeasonNow(): Promise<AnimeInfo[]> {
  const url = 'https://api.jikan.moe/v4/seasons/now?limit=25&sfw=true';
  const data = await jikanFetch<JikanResponse>(url);
  return data.data.map(mapAnime);
}

export function resetPages() {
  currentTopPage = 1;
  currentScoredPage = 1;
}

/**
 * Extract a franchise key from an anime title.
 * Removes season/part markers and subtitles after colons
 * to group related anime (e.g. different seasons) together.
 */
export function getFranchiseKey(title: string): string {
  let key = title.toLowerCase().trim();
  // Remove common season/part/cour markers
  key = key.replace(/\b(season|part|cour)\s*\d+/gi, '');
  key = key.replace(/:\s*(the\s+)?(final|second|third|fourth|first|fifth)\s*(season|part|cour|part)/gi, '');
  key = key.replace(/\b(2nd|3rd|4th|5th|1st)\s*(season|part|cour)\b/gi, '');
  key = key.replace(/:\s*[^:]*$/g, ''); // Remove subtitles after colon
  key = key.replace(/\s*\([^)]*\)\s*$/g, ''); // Remove trailing parenthetical
  key = key.replace(/\s*~[^~]*~\s*$/g, ''); // Remove trailing ~subtitle~
  key = key.replace(/\s+/g, ' ').trim();
  return key;
}

/**
 * Check if two anime titles belong to the same franchise.
 */
export function isSameFranchise(title1: string, title2: string): boolean {
  const key1 = getFranchiseKey(title1);
  const key2 = getFranchiseKey(title2);
  if (!key1 || !key2) return false;
  if (key1 === key2) return true;
  // Check if one key starts with the other (partial franchise match)
  const shorter = key1.length <= key2.length ? key1 : key2;
  const longer = key1.length <= key2.length ? key2 : key1;
  if (shorter.length >= 4 && longer.startsWith(shorter)) return true;
  return false;
}