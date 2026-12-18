import React, { useState, useEffect } from 'react';
import { Play, Pause, SplitSquareHorizontal, Columns2 } from 'lucide-react';

interface VideoComparePairProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  durationSec?: number;
}

function isVideoUrl(src: string): boolean {
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(src) || src.startsWith('blob:');
}

export const VideoComparePair: React.FC<VideoComparePairProps> = ({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Original',
  afterLabel = 'Background Swap',
  durationSec = 8,
}) => {
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<'side' | 'slider'>('side');
  const [splitPos, setSplitPos] = useState(52);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 100 / (durationSec * 10)));
    }, 100);
    return () => window.clearInterval(interval);
  }, [playing, durationSec]);

  const currentSec = Math.min(durationSec, Math.floor((progress / 100) * durationSec));
  const formatTime = (s: number) => `00:${String(s).padStart(2, '0')}`;

  const renderMedia = (src: string, alt: string, extraDelay = false) => {
    if (isVideoUrl(src)) {
      return (
        <video
          src={src}
          autoPlay={playing}
          loop
          muted
          playsInline
          className="h-full w-full object-cover"
        />
      );
    }
    return (
      <img
        src={src}
        alt={alt}
        className={`h-full w-full object-cover reel-motion ${!playing ? 'reel-motion-paused' : ''}`}
        style={extraDelay ? { animationDelay: '-0.6s' } : undefined}
      />
    );
  };

  return (
    <div className="space-y-3">
      {/* Subtle mode & playback controls matching dark minimal aesthetic */}
      <div className="flex items-center justify-between text-[11px] text-white/55 px-1">
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-white/80 hover:border-white/30 hover:text-white transition-colors cursor-pointer"
          >
            {playing ? <Pause className="h-3 w-3 text-[#00e5ff]" /> : <Play className="h-3 w-3 text-[#00e5ff]" />}
            <span>{playing ? 'Playing' : 'Paused'}</span>
          </button>
          <span className="font-mono text-[10px] text-white/45">
            {formatTime(currentSec)} / {formatTime(durationSec)} · 9:16
          </span>
        </div>

        <div className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.03] p-0.5">
          <button
            type="button"
            onClick={() => setMode('side')}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] transition-colors cursor-pointer ${
              mode === 'side' ? 'bg-white text-black font-semibold' : 'text-white/60 hover:text-white'
            }`}
            title="Side-by-side reel comparison"
          >
            <Columns2 className="h-3 w-3" />
            <span>Split</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('slider')}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] transition-colors cursor-pointer ${
              mode === 'slider' ? 'bg-white text-black font-semibold' : 'text-white/60 hover:text-white'
            }`}
            title="Interactive swipe comparison"
          >
            <SplitSquareHorizontal className="h-3 w-3" />
            <span>Wipe</span>
          </button>
        </div>
      </div>

      {mode === 'side' ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {/* Before Card */}
          <div className="group relative aspect-[9/16] overflow-hidden rounded-2xl border border-white/12 bg-[#0b101b]">
            {renderMedia(beforeSrc, `${beforeLabel} reel clip`)}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35" />
            <div className="absolute top-3 left-3">
              <span className="glass inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium text-white/90">
                <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
                {beforeLabel}
              </span>
            </div>
            <div className="absolute inset-x-3 bottom-3">
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full bg-white/80 transition-[width] duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* After Card */}
          <div className="group relative aspect-[9/16] overflow-hidden rounded-2xl border border-[#00e5ff]/40 bg-[#0b101b] shadow-[0_24px_70px_-28px_rgba(0,229,255,0.38)]">
            {renderMedia(afterSrc, `${afterLabel} AI output clip`, true)}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35" />
            <div className="absolute top-3 left-3">
              <span className="badge-lime h-label inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px]">
                <span className="h-1.5 w-1.5 rounded-full bg-black animate-pulse" />
                {afterLabel}
              </span>
            </div>
            <div className="absolute top-3 right-3">
              <span className="glass rounded-full px-2 py-0.5 text-[9px] font-semibold tracking-wider text-white/85">
                HD
              </span>
            </div>
            <div className="absolute inset-x-3 bottom-3">
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full bg-[#00e5ff] transition-[width] duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative mx-auto aspect-[9/16] max-w-[330px] overflow-hidden rounded-2xl border border-[#00e5ff]/40 bg-[#0b101b] select-none shadow-[0_24px_70px_-28px_rgba(0,229,255,0.38)]">
          {/* Base After Media */}
          {renderMedia(afterSrc, afterLabel)}

          {/* Clipped Before Media */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
          >
            {renderMedia(beforeSrc, beforeLabel)}
          </div>

          {/* Divider line */}
          <div
            className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#00e5ff] shadow-[0_0_14px_#00e5ff]"
            style={{ left: `${splitPos}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 rounded-full border border-[#00e5ff] bg-[#05070d]/85 backdrop-blur flex items-center justify-center text-[10px] font-bold text-[#00e5ff]">
              ↔
            </div>
          </div>

          <input
            type="range"
            min={5}
            max={95}
            value={splitPos}
            onChange={(e) => setSplitPos(Number(e.target.value))}
            aria-label="Slide to compare Original vs AI Result"
            className="absolute inset-0 h-full w-full opacity-0 cursor-ew-resize z-20"
          />

          <div className="pointer-events-none absolute top-3 left-3 z-10">
            <span className="glass rounded-full px-2.5 py-1 text-[10px] font-medium text-white">
              {beforeLabel}
            </span>
          </div>
          <div className="pointer-events-none absolute top-3 right-3 z-10">
            <span className="badge-lime h-label rounded-full px-2.5 py-1 text-[9px]">
              {afterLabel}
            </span>
          </div>
          <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10">
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full bg-[#00e5ff] transition-[width] duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
