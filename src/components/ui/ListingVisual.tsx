import React, { useState } from 'react';
import {
  Bike,
  Briefcase,
  Cpu,
  Dumbbell,
  Hammer,
  Lamp,
  Music2,
  Repeat,
  Shirt,
  Wrench,
} from 'lucide-react';

interface ListingVisualProps {
  visualKey?: string;
  mediaUrl?: string;
  title: string;
  badgeText?: string;
  aspect?: 'card' | 'hero' | 'square';
  className?: string;
}

const VISUAL_META: Record<
  string,
  { bg: string; gridColor: string; label: string; accent: string; Icon: React.FC<{ className?: string }> }
> = {
  elettronica: {
    bg: 'from-[#141418] via-[#1B1D24] to-[#0D0E12]',
    gridColor: 'rgba(255,122,0,0.16)',
    label: 'TECH',
    accent: '#FF7A00',
    Icon: Cpu,
  },
  casa: {
    bg: 'from-[#221E1A] via-[#1A1715] to-[#11100F]',
    gridColor: 'rgba(255,146,51,0.15)',
    label: 'DESIGN',
    accent: '#FF8C1A',
    Icon: Lamp,
  },
  officina: {
    bg: 'from-[#181512] via-[#141416] to-[#0A0A0B]',
    gridColor: 'rgba(255,122,0,0.2)',
    label: 'OFFICINA',
    accent: '#FF7A00',
    Icon: Hammer,
  },
  motori: {
    bg: 'from-[#11161A] via-[#14181D] to-[#0B0D10]',
    gridColor: 'rgba(255,122,0,0.16)',
    label: 'MOBILITÀ',
    accent: '#FF7A00',
    Icon: Bike,
  },
  moda: {
    bg: 'from-[#1F1A1D] via-[#171416] to-[#0D0C0D]',
    gridColor: 'rgba(255,138,38,0.14)',
    label: 'STILE',
    accent: '#FF9429',
    Icon: Shirt,
  },
  sport: {
    bg: 'from-[#121916] via-[#131716] to-[#0A0D0C]',
    gridColor: 'rgba(255,122,0,0.16)',
    label: 'SPORT',
    accent: '#FF7A00',
    Icon: Dumbbell,
  },
  musica: {
    bg: 'from-[#1A1512] via-[#181414] to-[#0D0B0B]',
    gridColor: 'rgba(255,122,0,0.18)',
    label: 'AUDIO',
    accent: '#FF7A00',
    Icon: Music2,
  },
  servizi: {
    bg: 'from-[#14171A] via-[#131518] to-[#0A0B0D]',
    gridColor: 'rgba(255,122,0,0.16)',
    label: 'SERVIZI',
    accent: '#FF7A00',
    Icon: Wrench,
  },
  scambio: {
    bg: 'from-[#1F1306] via-[#161210] to-[#0A0A0B]',
    gridColor: 'rgba(255,122,0,0.22)',
    label: 'BARATTO',
    accent: '#FF7A00',
    Icon: Repeat,
  },
  lavoro: {
    bg: 'from-[#121418] via-[#15161B] to-[#0A0A0B]',
    gridColor: 'rgba(255,122,0,0.16)',
    label: 'LAVORO',
    accent: '#FF7A00',
    Icon: Briefcase,
  },
};

export const ListingVisual: React.FC<ListingVisualProps> = ({
  visualKey = 'officina',
  mediaUrl,
  title,
  badgeText,
  aspect = 'card',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const meta = VISUAL_META[visualKey] ?? VISUAL_META.officina;
  const Icon = meta.Icon;
  const aspectClass =
    aspect === 'hero'
      ? 'aspect-[16/10]'
      : aspect === 'square'
      ? 'aspect-square'
      : 'aspect-[4/3]';

  if (mediaUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-zinc-900 ${aspectClass} ${className}`}>
        <img
          src={mediaUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {badgeText && (
          <div className="pointer-events-none absolute top-3 left-3 bg-[#0A0A0B]/90 text-[#FF7A00] px-2 py-0.5 text-[11px] font-mono font-semibold tracking-wider">
            {badgeText}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${meta.bg} ${aspectClass} ${className} select-none`}
    >
      {/* Architectural Blueprint Grid */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid-${visualKey}`} width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke={meta.gridColor} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${visualKey})`} />
        <circle cx="88%" cy="18%" r="58" fill="none" stroke="#FF7A00" strokeOpacity="0.28" strokeWidth="1.5" />
        <circle cx="88%" cy="18%" r="36" fill="#FF7A00" fillOpacity="0.08" />
        <path d="M -10 100% L 42% 58% L 110% 58%" fill="none" stroke="#FF7A00" strokeOpacity="0.22" strokeWidth="1" />
      </svg>

      {/* Editorial Centerpiece */}
      <div className="relative z-10 flex h-full w-full flex-col justify-between p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-widest text-[#FF7A00]">
            {badgeText || meta.label}
          </span>
          <span className="font-mono text-[10px] text-zinc-500">BAR8</span>
        </div>

        <div className="flex items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#FF7A00]/35 bg-[#FF7A00]/10 text-[#FF7A00] transition-transform duration-200 group-hover:scale-105">
            <Icon className="h-8 w-8 stroke-[1.6]" />
          </div>
        </div>

        <div className="flex items-end justify-between gap-2 border-t border-white/10 pt-2">
          <span className="line-clamp-1 text-xs font-medium text-zinc-200">{title}</span>
          <span className="font-mono text-[10px] text-zinc-400 shrink-0">{meta.label}</span>
        </div>
      </div>
    </div>
  );
};
