import React from 'react';
import {
  ModalOverlay,
  ShakeContainer,
  ModalHeader,
  ModalBody,
} from './style';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import type { PresidentCustomization } from '@/Shared/Types';
import { AlertTriangle, X } from 'lucide-react';

export interface InsufficientDesksModalProps {
  isOpen: boolean;
  desksCount: number;
  presidentCustomization?: PresidentCustomization;
  onClose: () => void;
}

export const InsufficientDesksModal: React.FC<InsufficientDesksModalProps> = ({
  isOpen,
  desksCount,
  presidentCustomization,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ShakeContainer onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <div className="flex items-center gap-2 text-white font-pixel text-xs">
            <AlertTriangle size={18} className="text-yellow-300 animate-pulse" />
            <span>INFRAESTRUTURA INSUFICIENTE (CLT)</span>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-rose-300 transition-colors p-1"
            title="Fechar aviso"
          >
            <X size={16} />
          </button>
        </ModalHeader>

        <ModalBody>
          <div className="flex items-start gap-4 p-3 bg-slate-900 border-2 border-rose-900/60">
            <div className="shrink-0 flex flex-col items-center">
              <PixelAvatar
                customization={presidentCustomization}
                seed={presidentCustomization ? undefined : 777}
                mood="stressed"
                size={56}
              />
              <span className="font-pixel text-[8px] text-rose-400 mt-1 uppercase">
                EM PÂNICO
              </span>
            </div>

            <div className="flex-1">
              <h4 className="font-pixel text-xs text-rose-300 mb-1">
                Capacidade de Mesas Esgotada!
              </h4>
              <p className="font-screen text-xs text-slate-200 leading-relaxed">
                Você só tem <strong>{desksCount} mesa(s) comprada(s)</strong>. Aumente a compra de estações de trabalho para admitir mais colaboradores CLT!
              </p>
              <p className="font-screen text-[10px] text-amber-300 mt-2 italic bg-amber-950/40 p-1.5 border border-amber-800/40">
                &ldquo;Pela legislação trabalhista e normas de ergonomia, cada colaborador contratado necessita obrigatoriamente de uma mesa individual com computador.&rdquo;
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <PixelButton variant="danger" size="md" onClick={onClose}>
              Entendido, vou ajustar as mesas!
            </PixelButton>
          </div>
        </ModalBody>
      </ShakeContainer>
    </ModalOverlay>
  );
};
