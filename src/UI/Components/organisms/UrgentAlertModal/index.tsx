import React from 'react';
import { AlertBadge, AlertDescription, ActionList } from './style';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import type { UrgentAlert } from '@/Shared/Types';
import { AlertTriangle } from 'lucide-react';

export interface UrgentAlertModalProps {
  alert: UrgentAlert | null;
  onResolveAlert: (alertId: string, actionId: string, actionType: string) => void;
}

export const UrgentAlertModal: React.FC<UrgentAlertModalProps> = ({ alert, onResolveAlert }) => {
  if (!alert) return null;

  return (
    <PixelModal
      isOpen={!!alert}
      title="COMUNICADO EXECUTIVO URGENTE"
      borderColor="#dc2626"
      maxWidth="600px"
    >
      <AlertBadge>
        <AlertTriangle size={14} className="text-red-400" />
        TEMPO CONGELADO: DECISÃO PRESIDENCIAL IMEDIATA
      </AlertBadge>

      <h3 className="font-pixel text-xs text-red-400 mb-2 uppercase">{alert.title}</h3>
      <AlertDescription>{alert.description}</AlertDescription>

      <ActionList>
        {alert.actions.map((act) => (
          <PixelButton
            key={act.id}
            variant={act.tone === 'emergency' ? 'danger' : 'neutral'}
            onClick={() => onResolveAlert(alert.id, act.id, act.actionType)}
          >
            {act.label}
          </PixelButton>
        ))}
      </ActionList>
    </PixelModal>
  );
};
