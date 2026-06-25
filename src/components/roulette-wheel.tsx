'use client';

import { useAppStore } from '@/lib/store';
import { calculateWeight } from '@/lib/preferences';
import type { AnimeInfo } from '@/lib/anime-api';
import { useRef, useEffect, useCallback, useState } from 'react';

const WHEEL_COLORS = [
  'rgba(203, 166, 247, 0.65)',
  'rgba(250, 179, 135, 0.65)',
  'rgba(137, 180, 250, 0.65)',
  'rgba(166, 227, 161, 0.65)',
  'rgba(249, 226, 175, 0.65)',
  'rgba(243, 139, 168, 0.65)',
  'rgba(137, 220, 235, 0.65)',
  'rgba(148, 226, 213, 0.65)',
  'rgba(186, 190, 254, 0.65)',
  'rgba(245, 194, 231, 0.65)',
  'rgba(250, 179, 135, 0.65)',
  'rgba(116, 199, 236, 0.65)',
];

const WHEEL_BORDERS = [
  'rgba(203, 166, 247, 0.9)',
  'rgba(250, 179, 135, 0.9)',
  'rgba(137, 180, 250, 0.9)',
  'rgba(166, 227, 161, 0.9)',
  'rgba(249, 226, 175, 0.9)',
  'rgba(243, 139, 168, 0.9)',
  'rgba(137, 220, 235, 0.9)',
  'rgba(148, 226, 213, 0.9)',
  'rgba(186, 190, 254, 0.9)',
  'rgba(245, 194, 231, 0.9)',
  'rgba(250, 179, 135, 0.9)',
  'rgba(116, 199, 236, 0.9)',
];

interface WeightedAnime {
  anime: AnimeInfo;
  weight: number;
  chance: number;
  startAngle: number;
  endAngle: number;
}

export default function RouletteWheel() {
  const {
    selectedAnime,
    preferences,
    isSpinning,
    setSpinning,
    setRouletteResult,
    rouletteResult,
    removeFromSelection,
    clearSelection,
    rouletteEqualWeights,
    setRouletteEqualWeights,
  } = useAppStore();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0);
  const velocityRef = useRef(0);
  const animFrameRef = useRef<number>(0);
  const segmentsRef = useRef<WeightedAnime[]>([]);
  const [showResult, setShowResult] = useState(false);

  const getSegments = useCallback((): WeightedAnime[] => {
    if (selectedAnime.length === 0) return [];

    const weighted = selectedAnime.map((anime) => ({
      anime,
      weight: rouletteEqualWeights ? 1 : calculateWeight(anime.prefScores, preferences),
      chance: 0,
      startAngle: 0,
      endAngle: 0,
    }));

    const totalWeight = weighted.reduce((sum, w) => sum + w.weight, 0);
    let currentAngle = 0;

    for (const w of weighted) {
      const sweep = (w.weight / totalWeight) * Math.PI * 2;
      w.startAngle = currentAngle;
      w.endAngle = currentAngle + sweep;
      w.chance = Math.round((w.weight / totalWeight) * 1000) / 10; // 1 decimal
      currentAngle += sweep;
    }

    return weighted;
  }, [selectedAnime, preferences, rouletteEqualWeights]);

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const radius = Math.min(cx, cy) - 4;

    ctx.clearRect(0, 0, rect.width, rect.height);

    const segments = segmentsRef.current;
    if (segments.length === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(49, 50, 68, 0.3)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(69, 71, 90, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = 'rgba(166, 173, 200, 0.3)';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Add anime to selection', cx, cy - 8);
      ctx.fillText('to spin the wheel', cx, cy + 12);
      return;
    }

    const rotation = angleRef.current;

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const startA = seg.startAngle + rotation;
      const endA = seg.endAngle + rotation;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startA, endA);
      ctx.closePath();

      ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
      ctx.fill();

      ctx.strokeStyle = WHEEL_BORDERS[i % WHEEL_BORDERS.length];
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Text
      const midAngle = (seg.startAngle + seg.endAngle) / 2 + rotation;
      const textRadius = radius * 0.65;
      const tx = cx + Math.cos(midAngle) * textRadius;
      const ty = cy + Math.sin(midAngle) * textRadius;

      ctx.save();
      ctx.translate(tx, ty);

      let textAngle = midAngle;
      if (textAngle > Math.PI / 2 && textAngle < (3 * Math.PI) / 2) {
        textAngle += Math.PI;
      }
      if (textAngle > (3 * Math.PI) / 2) {
        textAngle -= Math.PI * 2;
      }
      ctx.rotate(textAngle);

      ctx.fillStyle = 'rgba(205, 214, 244, 0.95)';
      ctx.font = `bold ${Math.max(9, Math.min(12, 180 / segments.length))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const title = seg.anime.title.length > 18 ? seg.anime.title.slice(0, 17) + '\u2026' : seg.anime.title;
      ctx.fillText(title, 0, 0);

      ctx.restore();
    }

    // Center
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(17, 17, 27, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(69, 71, 90, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Pointer
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius - 2);
    ctx.lineTo(cx - 10, cy - radius - 18);
    ctx.lineTo(cx + 10, cy - radius - 18);
    ctx.closePath();
    ctx.fillStyle = '#fab387';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }, []);

  const getWinner = useCallback((): AnimeInfo | null => {
    const segments = segmentsRef.current;
    if (segments.length === 0) return null;

    const pointerAngle = -Math.PI / 2;
    const rotation = angleRef.current;

    for (const seg of segments) {
      let start = (seg.startAngle + rotation) % (Math.PI * 2);
      let end = (seg.endAngle + rotation) % (Math.PI * 2);

      if (start < 0) start += Math.PI * 2;
      if (end < 0) end += Math.PI * 2;

      if (start < end) {
        if (pointerAngle + Math.PI * 2 >= start && pointerAngle + Math.PI * 2 <= end) return seg.anime;
        if (pointerAngle >= start && pointerAngle <= end) return seg.anime;
      } else {
        if (pointerAngle >= start || pointerAngle <= end) return seg.anime;
      }
    }
    return null;
  }, []);

  const spin = useCallback(() => {
    if (isSpinning || selectedAnime.length < 2) return;

    segmentsRef.current = getSegments();
    if (segmentsRef.current.length === 0) return;

    setSpinning(true);
    setShowResult(false);
    setRouletteResult(null);

    velocityRef.current = 0.3 + Math.random() * 0.3;
    angleRef.current = angleRef.current % (Math.PI * 2);

    const animate = () => {
      velocityRef.current *= 0.985;
      angleRef.current += velocityRef.current;

      drawWheel();

      if (velocityRef.current > 0.001) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setSpinning(false);
        const winner = getWinner();
        if (winner) {
          setRouletteResult(winner);
          setShowResult(true);
        }
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
  }, [isSpinning, selectedAnime, getSegments, drawWheel, getWinner, setSpinning, setRouletteResult]);

  useEffect(() => {
    segmentsRef.current = getSegments();
    drawWheel();
  }, [getSegments, drawWheel]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <div className="glass-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-[var(--ctp-text)]">Roulette Wheel</h3>
        <div className="flex items-center gap-2">
          {selectedAnime.length > 0 && (
            <span className="text-xs text-[var(--ctp-overlay1)] bg-[var(--ctp-surface0)] px-2.5 py-1 rounded-full">
              {selectedAnime.length} title{selectedAnime.length === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-center">
        {/* Canvas */}
        <div className="relative w-full max-w-sm aspect-square mx-auto lg:mx-0">
          <canvas ref={canvasRef} className="w-full h-full rounded-full" style={{ imageRendering: 'auto' }} />
        </div>

        {/* Controls & list */}
        <div className="flex-1 w-full space-y-4">
          {/* Weight mode toggle */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-[var(--ctp-overlay1)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rouletteEqualWeights}
                onChange={(e) => setRouletteEqualWeights(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-[var(--ctp-mauve)]"
              />
              Equal weights
            </label>
            {!rouletteEqualWeights && (
              <span className="text-[0.65rem] text-[var(--ctp-overlay0)]">
                Sizes based on preference match
              </span>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={spin}
              disabled={isSpinning || selectedAnime.length < 2}
              className="flex-1 py-3 px-4 rounded-xl bg-[var(--ctp-peach)]/15 hover:bg-[var(--ctp-peach)]/25 border border-[var(--ctp-peach)]/30 text-[var(--ctp-peach)] font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {isSpinning ? 'Spinning...' : 'Spin!'}
            </button>
            <button
              onClick={clearSelection}
              disabled={isSpinning || selectedAnime.length === 0}
              className="py-3 px-4 rounded-xl bg-[var(--ctp-surface0)] hover:bg-[var(--ctp-surface1)] border border-[var(--ctp-surface1)] text-[var(--ctp-overlay1)] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Clear
            </button>
          </div>

          {/* Result */}
          {showResult && rouletteResult && (
            <div className="p-3 rounded-xl bg-[var(--ctp-peach)]/10 border border-[var(--ctp-peach)]/20 animate-fade-in">
              <p className="text-xs text-[var(--ctp-peach)]/70 mb-1">Result:</p>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-[var(--ctp-text)]">{rouletteResult.title}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-[var(--ctp-overlay1)]">
                    {rouletteResult.score > 0 && <span>&#9733; {rouletteResult.score}</span>}
                    {rouletteResult.episodes && <span>{rouletteResult.episodes} ep</span>}
                    {rouletteResult.genres.slice(0, 3).map((g) => (
                      <span key={g} className="text-xs bg-[var(--ctp-surface0)] px-1.5 py-0.5 rounded">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
                <a
                  href={`https://myanimelist.net/anime/${rouletteResult.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-[var(--ctp-surface0)] hover:bg-[var(--ctp-surface1)] border border-[var(--ctp-surface1)] text-xs text-[var(--ctp-blue)] hover:text-[var(--ctp-sapphire)] transition-colors"
                >
                  MAL
                </a>
              </div>
            </div>
          )}

          {/* Selection list with chance % */}
          {selectedAnime.length > 0 && (
            <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-1.5">
              {selectedAnime.map((anime, idx) => {
                const seg = segmentsRef.current[idx];
                return (
                  <div
                    key={anime.id}
                    className="flex items-center gap-2 p-2 rounded-lg bg-[var(--ctp-surface0)]/30 hover:bg-[var(--ctp-surface0)]/60 group transition-colors"
                  >
                    <span className="text-xs text-[var(--ctp-overlay0)] w-5 text-center flex-shrink-0">
                      {idx + 1}
                    </span>
                    <img
                      src={anime.poster}
                      alt=""
                      className="w-7 h-10 rounded object-cover flex-shrink-0"
                    />
                    <span className="text-sm text-[var(--ctp-text)]/80 truncate flex-1">{anime.title}</span>
                    <span className="text-xs text-[var(--ctp-lavender)] font-mono flex-shrink-0 min-w-[38px] text-right">
                      {seg ? `${seg.chance}%` : '-'}
                    </span>
                    <button
                      onClick={() => removeFromSelection(anime.id)}
                      disabled={isSpinning}
                      className="opacity-0 group-hover:opacity-100 text-[var(--ctp-overlay0)] hover:text-[var(--ctp-red)] transition-all p-0.5 disabled:opacity-0"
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
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}