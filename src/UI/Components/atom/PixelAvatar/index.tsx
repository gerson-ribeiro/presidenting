import React from 'react';
import { AvatarWrapper } from './style';
import type { PresidentCustomization } from '@/Shared/Types';

export interface PixelAvatarProps {
  seed?: number;
  customization?: PresidentCustomization;
  morale?: number;
  mood?: 'normal' | 'happy' | 'stressed' | 'tired';
  size?: number;
  className?: string;
  title?: string;
}

export const SKIN_TONES = [
  { label: 'Clara', color: '#ffd1b3' },
  { label: 'Bege', color: '#fcd5b5' },
  { label: 'Morena Clara', color: '#d4a373' },
  { label: 'Morena Escura', color: '#a3704c' },
  { label: 'Negra', color: '#583b28' },
];

export const HAIR_COLORS = [
  { label: 'Preto', color: '#1e1b18' },
  { label: 'Castanho', color: '#4a2e18' },
  { label: 'Loiro', color: '#ca8a04' },
  { label: 'Ruivo', color: '#b91c1c' },
  { label: 'Grisalho', color: '#94a3b8' },
];

export const SUIT_COLORS = [
  { label: 'Preto Executivo', color: '#0f172a' },
  { label: 'Azul Marinho', color: '#1e3a8a' },
  { label: 'Cinza Grafite', color: '#334155' },
  { label: 'Vinho Presidencial', color: '#881337' },
  { label: 'Marrom Café', color: '#451a03' },
];

export const TIE_COLORS = [
  { label: 'Vermelha Poder', color: '#dc2626' },
  { label: 'Azul Confiança', color: '#2563eb' },
  { label: 'Dourada Sucesso', color: '#eab308' },
  { label: 'Verde Lucro', color: '#059669' },
  { label: 'Rosa Executiva', color: '#e11d48' },
];

export const PixelAvatar: React.FC<PixelAvatarProps> = ({
  seed,
  customization,
  morale = 75,
  mood,
  size = 40,
  className,
  title,
}) => {
  let skin: string;
  let hair: string;
  let suit: string;
  let tie: string;
  let hairStyle = 'short';
  let facialHair = 'none';
  let glassesType = 'none';
  const effectiveMood = mood || customization?.mood || (morale >= 65 ? 'happy' : morale < 35 ? 'stressed' : 'normal');

  if (customization) {
    const skinIdx = Math.abs(customization.skinToneIndex ?? 0) % SKIN_TONES.length;
    const hairIdx = Math.abs(customization.hairColorIndex ?? 0) % HAIR_COLORS.length;
    const suitIdx = Math.abs(customization.suitColorIndex ?? 0) % SUIT_COLORS.length;
    const tieIdx = Math.abs(customization.tieColorIndex ?? 0) % TIE_COLORS.length;
    skin = SKIN_TONES[skinIdx].color;
    hair = HAIR_COLORS[hairIdx].color;
    suit = SUIT_COLORS[suitIdx].color;
    tie = TIE_COLORS[tieIdx].color;
    hairStyle = customization.hairStyle || 'short';
    facialHair = customization.facialHair || 'none';
    glassesType = customization.glasses || 'none';
  } else {
    const safeSeed = Math.abs(seed ?? 1) || 1;
    skin = SKIN_TONES[safeSeed % SKIN_TONES.length].color;
    hair = HAIR_COLORS[(safeSeed * 3) % HAIR_COLORS.length].color;
    suit = SUIT_COLORS[(safeSeed * 7) % SUIT_COLORS.length].color;
    tie = TIE_COLORS[(safeSeed * 11) % TIE_COLORS.length].color;
    glassesType = safeSeed % 3 === 0 ? 'square' : 'none';
    facialHair = safeSeed % 4 === 0 && safeSeed % 2 !== 0 ? 'mustache' : 'none';
    hairStyle = safeSeed % 5 === 0 ? 'executive' : safeSeed % 4 === 0 ? 'slick' : 'short';
  }

  const isHappy = effectiveMood === 'happy';
  const isStressed = effectiveMood === 'stressed';
  const isTired = effectiveMood === 'tired';

  return (
    <AvatarWrapper $size={size} className={className} title={title}>
      <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
        {/* Fundo sutil de crachá */}
        <rect width="16" height="16" fill="#0f172a" />

        {/* Terno / Roupa (linhas 12 a 15) */}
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

        {/* Cabelo conforme o estilo */}
        {hairStyle === 'bald' && (
          <>
            <rect x="3" y="5" width="1" height="3" fill={hair} />
            <rect x="12" y="5" width="1" height="3" fill={hair} />
          </>
        )}
        {hairStyle === 'short' && (
          <>
            <rect x="4" y="2" width="8" height="3" fill={hair} />
            <rect x="3" y="3" width="2" height="3" fill={hair} />
            <rect x="11" y="3" width="2" height="3" fill={hair} />
          </>
        )}
        {hairStyle === 'executive' && (
          <>
            <rect x="4" y="2" width="8" height="3" fill={hair} />
            <rect x="3" y="3" width="2" height="4" fill={hair} />
            <rect x="11" y="3" width="2" height="2" fill={hair} />
            <rect x="5" y="4" width="3" height="1" fill={hair} />
          </>
        )}
        {hairStyle === 'slick' && (
          <>
            <rect x="4" y="2" width="8" height="2" fill={hair} />
            <rect x="3" y="3" width="2" height="3" fill={hair} />
            <rect x="11" y="3" width="2" height="3" fill={hair} />
            <rect x="5" y="3" width="6" height="1" fill="#000000" opacity="0.3" />
          </>
        )}
        {hairStyle === 'long' && (
          <>
            <rect x="4" y="2" width="8" height="3" fill={hair} />
            <rect x="3" y="3" width="2" height="7" fill={hair} />
            <rect x="11" y="3" width="2" height="7" fill={hair} />
          </>
        )}

        {/* Sobrancelhas de estresse / choque */}
        {isStressed && (
          <>
            <rect x="5" y="5" width="2" height="1" fill="#0f172a" />
            <rect x="9" y="5" width="2" height="1" fill="#0f172a" />
          </>
        )}

        {/* Olhos (linha 7) */}
        {glassesType === 'none' ? (
          <>
            <rect x="6" y="7" width="1" height="1" fill="#0f172a" />
            <rect x="9" y="7" width="1" height="1" fill="#0f172a" />
          </>
        ) : glassesType === 'metal' ? (
          <>
            <rect x="5" y="6" width="3" height="3" fill="none" stroke="#94a3b8" strokeWidth="0.8" />
            <rect x="8" y="6" width="3" height="3" fill="none" stroke="#94a3b8" strokeWidth="0.8" />
            <rect x="6" y="7" width="1" height="1" fill="#0f172a" />
            <rect x="9" y="7" width="1" height="1" fill="#0f172a" />
          </>
        ) : glassesType === 'round' ? (
          <>
            <circle cx="6.5" cy="7.5" r="1.3" fill="none" stroke="#eab308" strokeWidth="0.8" />
            <circle cx="9.5" cy="7.5" r="1.3" fill="none" stroke="#eab308" strokeWidth="0.8" />
            <rect x="6" y="7" width="1" height="1" fill="#0f172a" />
            <rect x="9" y="7" width="1" height="1" fill="#0f172a" />
          </>
        ) : (
          /* Square preto */
          <>
            <rect x="5" y="6" width="3" height="3" fill="none" stroke="#000000" strokeWidth="1" />
            <rect x="8" y="6" width="3" height="3" fill="none" stroke="#000000" strokeWidth="1" />
            <rect x="6" y="7" width="1" height="1" fill="#0f172a" />
            <rect x="9" y="7" width="1" height="1" fill="#0f172a" />
          </>
        )}

        {/* Gota de suor frio na têmpora em momentos de choque ou estresse financeiro */}
        {isStressed && (
          <>
            <rect x="12" y="5" width="1" height="2" fill="#38bdf8" />
            <rect x="13" y="6" width="1" height="2" fill="#0284c7" />
          </>
        )}

        {/* Bochechas coradas no sucesso */}
        {isHappy && (
          <>
            <rect x="4" y="8" width="1" height="1" fill="#fb7185" opacity="0.6" />
            <rect x="11" y="8" width="1" height="1" fill="#fb7185" opacity="0.6" />
          </>
        )}

        {/* Barba / Bigode */}
        {facialHair === 'mustache' && <rect x="6" y="9" width="4" height="1" fill={hair} />}
        {facialHair === 'beard' && (
          <>
            <rect x="5" y="10" width="6" height="2" fill={hair} />
            <rect x="4" y="9" width="1" height="2" fill={hair} />
            <rect x="11" y="9" width="1" height="2" fill={hair} />
          </>
        )}
        {facialHair === 'goatee' && (
          <>
            <rect x="7" y="10" width="2" height="2" fill={hair} />
            <rect x="6" y="9" width="4" height="1" fill={hair} />
          </>
        )}

        {/* Boca baseada no humor */}
        {isHappy ? (
          <>
            <rect x="6" y="9" width="4" height="2" fill="#881337" />
            <rect x="7" y="9" width="2" height="1" fill="#ffffff" />
          </>
        ) : isStressed ? (
          /* Boca tensa / aberta de preocupação */
          <>
            <rect x="6" y="10" width="4" height="1" fill="#881337" />
            <rect x="6" y="11" width="1" height="1" fill="#881337" />
            <rect x="9" y="11" width="1" height="1" fill="#881337" />
          </>
        ) : isTired ? (
          /* Boca caída de cansaço */
          <>
            <rect x="7" y="10" width="2" height="1" fill="#881337" />
            <rect x="6" y="11" width="1" height="1" fill="#881337" />
            <rect x="9" y="11" width="1" height="1" fill="#881337" />
          </>
        ) : (
          /* Normal / Neutro confiante */
          <rect x="7" y="10" width="2" height="1" fill="#881337" />
        )}
      </svg>
    </AvatarWrapper>
  );
};
