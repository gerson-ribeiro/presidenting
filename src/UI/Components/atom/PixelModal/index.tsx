import React, { useEffect, useRef } from 'react';
import { ModalBackdrop, ModalCard, ModalHeader, ModalTitle, ModalCloseBtn, ModalBody } from './style';
import { X } from 'lucide-react';

export interface PixelModalProps {
  isOpen: boolean;
  title: string;
  onClose?: () => void;
  children: React.ReactNode;
  maxWidth?: string;
  borderColor?: string;
}

export const PixelModal: React.FC<PixelModalProps> = ({
  isOpen,
  title,
  onClose,
  children,
  maxWidth,
  borderColor,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <ModalBackdrop role="dialog" aria-modal="true" aria-label={title}>
      <ModalCard ref={cardRef} $maxWidth={maxWidth} $borderColor={borderColor}>
        <ModalHeader>
          <ModalTitle>{title}</ModalTitle>
          {onClose && (
            <ModalCloseBtn onClick={onClose} title="Fechar modal (ESC)">
              <X size={16} />
            </ModalCloseBtn>
          )}
        </ModalHeader>
        <ModalBody>{children}</ModalBody>
      </ModalCard>
    </ModalBackdrop>
  );
};
