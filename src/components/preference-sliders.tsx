'use client';

import { useAppStore, type Preferences } from '@/lib/store';

interface SliderConfig {
  key: keyof Preferences;
  label: string;
  left: string;
  right: string;
  icon: string;
  tooltip: string;
}

const SLIDERS: SliderConfig[] = [
  {
    key: 'tone',
    label: 'Tone',
    left: 'Dark',
    right: 'Cheerful',
    icon: '&#127769;',
    tooltip:
      'The overall mood. Dark = grim, psychological, horror. Cheerful = comedy, slice of life, healing. E.g. "Death Note" is dark, "K-On!" is cheerful.',
  },
  {
    key: 'pace',
    label: 'Pace',
    left: 'Relaxed',
    right: 'Dynamic',
    icon: '&#9889;',
    tooltip:
      'How fast-paced the show feels. Relaxed = slow, atmospheric, slice of life. Dynamic = action-packed, fast plot. E.g. "Mushishi" is relaxed, "Demon Slayer" is dynamic.',
  },
  {
    key: 'depth',
    label: 'Depth',
    left: 'Light',
    right: 'Deep',
    icon: '&#129504;',
    tooltip:
      'Story and thematic complexity. Light = easy to watch, entertainment-focused. Deep = philosophical, thought-provoking, complex narrative. E.g. "Nichijou" is light, "Serial Experiments Lain" is deep.',
  },
  {
    key: 'length',
    label: 'Length',
    left: 'Short',
    right: 'Long',
    icon: '&#9201;',
    tooltip:
      'Preferred episode count. Short = 1-12 episodes. Long = 50+ episodes. The feed prioritizes anime matching your preferred length.',
  },
  {
    key: 'niche',
    label: 'Niche',
    left: 'Mainstream',
    right: 'Obscure',
    icon: '&#128269;',
    tooltip:
      'How popular the anime is. Mainstream = widely known (e.g. Naruto, One Piece). Obscure = few MAL members, hidden gems. Useful if you already know all the popular titles.',
  },
];

export default function PreferenceSliders() {
  const { preferences, updatePreference, watchedAnime } = useAppStore();

  return (
    <div className="glass-card">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-semibold text-[var(--ctp-text)]">Your Preferences</h3>
        <span className="text-xs text-[var(--ctp-overlay1)] bg-[var(--ctp-surface0)] px-2.5 py-1 rounded-full">
          Watched: {watchedAnime.length} title{watchedAnime.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="space-y-5">
        {SLIDERS.map((slider) => {
          const value = preferences[slider.key];

          return (
            <div key={slider.key} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="tooltip-trigger text-[var(--ctp-subtext1)] flex items-center gap-1.5">
                  <span
                    className="text-base"
                    dangerouslySetInnerHTML={{ __html: slider.icon }}
                  />
                  {slider.label}
                  <span className="tooltip-content">
                    {slider.tooltip}
                  </span>
                </span>
                <span
                  className="text-[var(--ctp-overlay1)] font-mono text-xs tabular-nums"
                  style={{
                    color:
                      value > 15
                        ? 'var(--ctp-peach)'
                        : value < -15
                          ? 'var(--ctp-blue)'
                          : undefined,
                  }}
                >
                  {value > 0 ? '+' : ''}
                  {value}
                </span>
              </div>

              <input
                type="range"
                min={-50}
                max={50}
                step={1}
                value={value}
                onChange={(e) => updatePreference(slider.key, Number(e.target.value))}
                className="preference-slider w-full"
              />

              <div className="flex justify-between text-xs">
                <span
                  className={
                    value < -15
                      ? 'text-[var(--ctp-blue)]'
                      : 'text-[var(--ctp-overlay0)]'
                  }
                >
                  {slider.left}
                </span>
                <span
                  className={
                    value > 15
                      ? 'text-[var(--ctp-peach)]'
                      : 'text-[var(--ctp-overlay0)]'
                  }
                >
                  {slider.right}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}