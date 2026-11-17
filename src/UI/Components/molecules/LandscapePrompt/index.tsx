import React, { useState, useEffect } from 'react';
import {
  OverlayContainer,
  RetroPhoneIcon,
  LandscapeTitle,
  LandscapeMessage,
} from './style';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { Maximize2 } from 'lucide-react';

export const LandscapePrompt: React.FC = () => {
  const [isPortraitMobile, setIsPortraitMobile] = useState<boolean>(false);

  useEffect(() => {
    const checkOrientation = () => {
      // Verifica se é tela de smartphone/tablet em orientação retrato
      const isNarrow = window.innerWidth <= 900;
      const isPortrait = window.innerHeight > window.innerWidth;
      setIsPortraitMobile(isNarrow && isPortrait);
    };

    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  const handleRequestLandscape = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      if (typeof screen !== 'undefined' && 'orientation' in screen && (screen.orientation as any)?.lock) {
        await (screen.orientation as any).lock('landscape').catch(() => {});
      }
    } catch {
      // Ignora erro
    }
  };

  if (!isPortraitMobile) return null;

  return (
    <OverlayContainer data-testid="landscape-prompt-overlay">
      <RetroPhoneIcon />
      <LandscapeTitle>
        GIRE SEU DISPOSITIVO PARA O MODO PAISAGEM 🔄
      </LandscapeTitle>
      <LandscapeMessage>
        Presidenting é um simulador corporativo executivo de alta densidade projetado exclusivamente para visualização horizontal (Landscape).
      </LandscapeMessage>
      <PixelButton
        variant="gold"
        size="md"
        onClick={handleRequestLandscape}
      >
        <Maximize2 size={14} className="inline mr-1" />
        Travar Modo Paisagem / Tela Cheia
      </PixelButton>
    </OverlayContainer>
  );
};
