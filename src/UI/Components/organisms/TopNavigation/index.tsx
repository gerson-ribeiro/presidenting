import React, { useState } from 'react';
import {
  Building2,
  DollarSign,
  Users,
  Package,
  Scale,
  Briefcase,
  TrendingUp,
  Newspaper,
  Megaphone,
  Crown,
  Volume2,
  VolumeX,
  Music,
  Play,
  Square,
  Maximize2,
  Minimize2,
  AlertOctagon,
  SunMedium,
  Clock,
} from 'lucide-react';
import {
  NavHeader,
  TopSection,
  CompanyInfo,
  CompanyTitle,
  LevelBadge,
  TabBar,
  TabButton,
  NewspaperButton,
  AudioControlsGroup,
  AudioIconButton,
  HeaderActionButtons,
} from './style';
import { MoneyDisplay } from '@/UI/Components/molecules/MoneyDisplay';
import { TimeController } from '@/UI/Components/molecules/TimeController';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { soundEngine } from '@/GameEngine/Audio/soundEngine';
import type { GameSpeed, GameTime, PresidentCustomization, NavigationTab } from '@/Shared/Types';

export interface TopNavigationProps {
  companyName: string;
  president?: PresidentCustomization;
  companyLevel: number;
  cash: number;
  totalDebt: number;
  time: GameTime;
  speed: GameSpeed;
  activeTab: NavigationTab;
  hasUnreadNewspaper?: boolean;
  pendingQuestsCount?: number;
  skillPoints?: number;
  dayPhase?: 'planning' | 'working' | 'recap';
  workshiftEndHour?: number;
  activeMacroShock?: { title: string; daysRemaining: number } | null;
  onSetSpeed: (speed: GameSpeed) => void;
  onSelectTab: (tab: NavigationTab) => void;
  onOpenNewspaper?: () => void;
  onStartDay?: () => void;
  onEndDay?: () => void;
  onOpenCrisis?: () => void;
  onToggleFullscreen?: () => void;
  isFullscreen?: boolean;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({
  companyName,
  president,
  companyLevel,
  cash,
  totalDebt,
  time,
  speed,
  activeTab,
  hasUnreadNewspaper,
  pendingQuestsCount,
  skillPoints,
  dayPhase,
  workshiftEndHour = 18,
  activeMacroShock,
  onSetSpeed,
  onSelectTab,
  onOpenNewspaper,
  onStartDay,
  onEndDay,
  onOpenCrisis,
  onToggleFullscreen,
  isFullscreen,
}) => {
  const presidentMood = cash < 0 ? 'stressed' : cash > 45000 ? 'happy' : 'normal';
  const [audioSettings, setAudioSettings] = useState(() => soundEngine.getSettings());

  const handleToggleMute = () => {
    const isMuted = soundEngine.toggleMute();
    setAudioSettings(soundEngine.getSettings());
    if (!isMuted) {
      soundEngine.play('bip_click');
    }
  };

  const handleToggleMusic = () => {
    soundEngine.toggleMusic();
    setAudioSettings(soundEngine.getSettings());
    soundEngine.play('bip_click');
  };

  const handleSelectTabWithSound = (tab: NavigationTab) => {
    soundEngine.play('bip_click');
    onSelectTab(tab);
  };

  const handleOpenNewspaperWithSound = () => {
    soundEngine.play('bip_click');
    onOpenNewspaper?.();
  };

  return (
    <NavHeader>
      <TopSection>
        <CompanyInfo>
          {president && (
            <PixelAvatar
              customization={president}
              size={36}
              mood={presidentMood}
              title={`${president.name} (Presidente)`}
            />
          )}
          <div>
            <div className="flex items-center gap-2">
              <CompanyTitle>
                <Briefcase className="text-amber-400" size={16} />
                {companyName}
              </CompanyTitle>
              <LevelBadge>LVL {companyLevel}</LevelBadge>
            </div>
            {president && (
              <span className="font-screen text-[10px] text-amber-300 block">
                Presidência: {president.name}
              </span>
            )}
          </div>
        </CompanyInfo>

        <div className="flex items-center gap-3 flex-wrap">
          <MoneyDisplay cash={cash} totalDebt={totalDebt} />

          <HeaderActionButtons>
            {dayPhase === 'planning' ? (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 font-pixel text-[9px]">
                <SunMedium size={12} className="text-amber-400" />
                PLANEJAMENTO MATINAL
              </span>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-pixel text-[9px]">
                <Clock size={12} className="text-emerald-400 animate-pulse" />
                EXPEDIENTE EM OPERAÇÃO
              </span>
            )}

            {activeMacroShock && (
              <PixelButton
                variant="danger"
                size="sm"
                onClick={onOpenCrisis || onOpenNewspaper}
                className="animate-pulse"
                title={`Crise Ativa: ${activeMacroShock.title} (${activeMacroShock.daysRemaining} dias restantes)`}
              >
                <AlertOctagon size={12} className="inline mr-1" />
                🚨 Crise ({activeMacroShock.daysRemaining}d)
              </PixelButton>
            )}

            {dayPhase === 'planning' && onStartDay && (
              <PixelButton
                variant="success"
                size="sm"
                onClick={onStartDay}
                title="Iniciar expediente de trabalho dos colaboradores"
              >
                <Play size={12} className="inline mr-1" />
                ▶ INICIAR EXPEDIENTE
              </PixelButton>
            )}

            {dayPhase === 'working' && onEndDay && (
              <PixelButton
                variant="danger"
                size="sm"
                onClick={onEndDay}
                className={time.hour >= workshiftEndHour ? 'ring-2 ring-rose-400 animate-pulse font-bold' : ''}
                title="Encerrar expediente comercial e liquidar diárias"
              >
                <Square size={12} className="inline mr-1" />
                ⏹ Encerrar Expediente
              </PixelButton>
            )}

            {onToggleFullscreen && (
              <AudioIconButton
                onClick={onToggleFullscreen}
                title={isFullscreen ? 'Sair da Tela Cheia' : 'Entrar em Tela Cheia'}
                aria-label="Tela Cheia"
              >
                {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                <span className="hidden sm:inline">{isFullscreen ? 'JANELA' : 'FULL'}</span>
              </AudioIconButton>
            )}
          </HeaderActionButtons>
        </div>

        <div className="flex items-center gap-2">
          <AudioControlsGroup>
            <AudioIconButton
              $isMuted={audioSettings.isMuted}
              onClick={handleToggleMute}
              title={audioSettings.isMuted ? 'Desmutar Sons do Jogo' : 'Mutar Todos os Sons'}
              aria-label="Controle de Som Mudo"
            >
              {audioSettings.isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span className="hidden sm:inline">{audioSettings.isMuted ? 'MUDO' : 'SFX'}</span>
            </AudioIconButton>

            <AudioIconButton
              $isActive={audioSettings.isMusicEnabled && !audioSettings.isMuted}
              onClick={handleToggleMusic}
              title={audioSettings.isMusicEnabled ? 'Desligar Trilha Sonora Chiptune 8-Bit' : 'Tocar Trilha Sonora Chiptune 8-Bit'}
              aria-label="Controle de Trilha Sonora Chiptune"
            >
              <Music size={14} />
              <span className="hidden sm:inline">{audioSettings.isMusicEnabled ? 'BGM ON' : 'BGM'}</span>
            </AudioIconButton>
          </AudioControlsGroup>

          <TimeController time={time} speed={speed} onSetSpeed={onSetSpeed} />
        </div>
      </TopSection>

      <TabBar>
        <TabButton $isActive={activeTab === 'office'} onClick={() => handleSelectTabWithSound('office')}>
          <Building2 size={14} />
          Escritório
        </TabButton>
        <TabButton $isActive={activeTab === 'finance'} onClick={() => handleSelectTabWithSound('finance')}>
          <DollarSign size={14} />
          Finanças
        </TabButton>
        <TabButton $isActive={activeTab === 'employees'} onClick={() => handleSelectTabWithSound('employees')}>
          <Users size={14} />
          Equipe & RH
        </TabButton>
        <TabButton $isActive={activeTab === 'products'} onClick={() => handleSelectTabWithSound('products')}>
          <Package size={14} />
          Produtos & Vendas
        </TabButton>
        <TabButton $isActive={activeTab === 'marketing'} onClick={() => handleSelectTabWithSound('marketing')}>
          <Megaphone size={14} />
          Marketing
        </TabButton>
        <TabButton $isActive={activeTab === 'cabinet' || activeTab === 'quests'} onClick={() => handleSelectTabWithSound('cabinet')}>
          <Crown size={14} />
          Gabinete & Metas {((pendingQuestsCount || 0) > 0 || (skillPoints || 0) > 0) ? `(★)` : ''}
        </TabButton>
        <TabButton $isActive={activeTab === 'legal'} onClick={() => handleSelectTabWithSound('legal')}>
          <Scale size={14} />
          Jurídico CLT
        </TabButton>
        <TabButton $isActive={activeTab === 'market'} onClick={() => handleSelectTabWithSound('market')}>
          <TrendingUp size={14} />
          Mercado & Ações
        </TabButton>

        {onOpenNewspaper && (
          <NewspaperButton
            $hasUnread={hasUnreadNewspaper}
            onClick={handleOpenNewspaperWithSound}
            title="Abrir Gazeta dos Negócios"
          >
            <Newspaper size={14} />
            Gazeta {hasUnreadNewspaper ? '🔴' : ''}
          </NewspaperButton>
        )}
      </TabBar>
    </NavHeader>
  );
};
