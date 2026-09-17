import React from 'react';
import { AvatarWrapper } from './style';

export interface PixelAvatarProps {
  seed: number;
  morale?: number;
  mood?: 'normal' | 'happy' | 'stressed' | 'tired';
  size?: number;
  className?: string;
  title?: string;
}

const skinTones = ['#ffd1b3', '#fcd5b5', '#d4a373', '#a3704c', '#583b28'];
const hairColors = ['#1e1b18', '#4a2e18', '#d4a373', '#9c3822', '#78716c'];
const suitColors = ['#1e293b', '#0f172a', '#1e3a8a', '#064e3b', '#4c1d95'];
const tieColors = ['#dc2626', '#2563eb', '#d97706', '#059669', '#e11d48'];

export const PixelAvatar: React.FC<PixelAvatarProps> = ({
  seed,
  morale = 75,
  mood,
  size = 40,
  className,
  title,
}) => {
  const safeSeed = Math.abs(seed) || 1;
  const skin = skinTones[safeSeed % skinTones.length];
  const hair = hairColors[(safeSeed * 3) % hairColors.length];
  const suit = suitColors[(safeSeed * 7) % suitColors.length];
  const tie = tieColors[(safeSeed * 11) % tieColors.length];
  const hasGlasses = safeSeed % 3 === 0;
  const hasMustache = safeSeed % 4 === 0 && safeSeed % 2 !== 0;

  // Determina expressão da boca
  const isHappy = mood === 'happy' || (!mood && morale >= 65);
  const isSad = mood === 'stressed' || mood === 'tired' || (!mood && morale < 35);

  return (
    <AvatarWrapper $size={size} className={className} title={title}>
      <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
        {/* Fundo sutil de crachá */}
        <rect width="16" height="16" fill="#0f172a" />

        {/* Terno / Roupa (linhas 11 a 15) */}
        <rect x="3" y="12" width="10" height="4" fill={suit} />
        {/* Camisa branca no peito */}
        <rect x="6" y="12" width="4" height="4" fill="#f8fafc" />
        {/* Gravata corporativa */}
        <rect x="7" y="12" width="2" height="3" fill={tie} />
        {/* Golas do paletó */}
        <rect x="4" y="12" width="2" height="2" fill={suit} />
        <rect x="10" y="12" width="2" height="2" fill={suit} />

        {/* Cabeça / Rosto (linhas 4 a 11) */}
        <rect x="5" y="4" width="6" height="8" fill={skin} />
        <rect x="4" y="6" width="1" height="4" fill={skin} />
        <rect x="11" y="6" width="1" height="4" fill={skin} />

        {/* Cabelo (linhas 2 a 5) */}
        <rect x="4" y="2" width="8" height="3" fill={hair} />
        <rect x="3" y="3" width="2" height="3" fill={hair} />
        <rect x="11" y="3" width="2" height="3" fill={hair} />
        {safeSeed % 2 === 0 && <rect x="5" y="5" width="2" height="1" fill={hair} />}

        {/* Olhos (linha 7) */}
        {!hasGlasses ? (
          <>
            <rect x="6" y="7" width="1" height="1" fill="#0f172a" />
            <rect x="9" y="7" width="1" height="1" fill="#0f172a" />
          </>
        ) : (
          /* Óculos Executivos */
          <>
            <rect x="5" y="6" width="3" height="3" fill="none" stroke="#38bdf8" strokeWidth="0.8" />
            <rect x="8" y="6" width="3" height="3" fill="none" stroke="#38bdf8" strokeWidth="0.8" />
            <rect x="6" y="7" width="1" height="1" fill="#0f172a" />
            <rect x="9" y="7" width="1" height="1" fill="#0f172a" />
          </>
        )}

        {/* Bigode (se houver) */}
        {hasMustache && <rect x="6" y="9" width="4" height="1" fill={hair} />}

        {/* Boca (linha 10) baseada no moral */}
        {isHappy ? (
          <>
            <rect x="7" y="10" width="2" height="1" fill="#881337" />
            <rect x="6" y="9" width="1" height="1" fill="#881337" />
            <rect x="9" y="9" width="1" height="1" fill="#881337" />
          </>
        ) : isSad ? (
          <>
            <rect x="7" y="9" width="2" height="1" fill="#881337" />
            <rect x="6" y="10" width="1" height="1" fill="#881337" />
            <rect x="9" y="10" width="1" height="1" fill="#881337" />
          </>
        ) : (
          <rect x="7" y="10" width="2" height="1" fill="#881337" />
        )}
      </svg>
    </AvatarWrapper>
  );
};
