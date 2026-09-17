import React from 'react';
import { TimeContainer, TimeText, SpeedButtonGroup, SpeedButton } from './style';
import type { GameSpeed, GameTime } from '@/Shared/Types';
import { formatGameTime } from '@/Shared/Utils/formatters';
import { Pause, Play, FastForward } from 'lucide-react';

export interface TimeControllerProps {
  time: GameTime;
  speed: GameSpeed;
  onSetSpeed: (speed: GameSpeed) => void;
}

export const TimeController: React.FC<TimeControllerProps> = ({ time, speed, onSetSpeed }) => {
  return (
    <TimeContainer>
      <TimeText>{formatGameTime(time.hour, time.day, time.month, time.year)}</TimeText>
      <SpeedButtonGroup>
        <SpeedButton $isActive={speed === 0} onClick={() => onSetSpeed(0)} title="Pausar">
          <Pause size={10} />
        </SpeedButton>
        <SpeedButton $isActive={speed === 1} onClick={() => onSetSpeed(1)} title="Velocidade Normal 1x">
          <Play size={10} />
        </SpeedButton>
        <SpeedButton $isActive={speed === 2} onClick={() => onSetSpeed(2)} title="Acelerado 2x">
          <FastForward size={10} />
        </SpeedButton>
        <SpeedButton $isActive={speed === 3} onClick={() => onSetSpeed(3)} title="Ultra Rápido 3x">
          3X
        </SpeedButton>
      </SpeedButtonGroup>
    </TimeContainer>
  );
};
