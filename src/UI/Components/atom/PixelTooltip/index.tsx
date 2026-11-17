import React, { useState, useRef, useEffect } from 'react';
import {
  TooltipContainer,
  QuestionButton,
  TooltipPopover,
  TooltipHeader,
  TooltipTitle,
  TooltipBody,
} from './style';

export interface PixelTooltipProps {
  title?: string;
  content: React.ReactNode;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  size?: 'sm' | 'md';
  className?: string;
}

export const PixelTooltip: React.FC<PixelTooltipProps> = ({
  title,
  content,
  placement = 'top',
  size = 'sm',
  className,
}) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsVisible(false);
      }
    };

    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isVisible]);

  return (
    <TooltipContainer
      ref={containerRef}
      className={className}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      <QuestionButton
        type="button"
        $size={size}
        aria-label={title ? `Dúvida: ${title}` : 'Ajuda e esclarecimento'}
        onClick={(e) => {
          e.stopPropagation();
          setIsVisible((prev) => !prev);
        }}
      >
        ?
      </QuestionButton>

      {isVisible && (
        <TooltipPopover $placement={placement} role="tooltip">
          {title && (
            <TooltipHeader>
              <TooltipTitle>{title}</TooltipTitle>
            </TooltipHeader>
          )}
          <TooltipBody>{content}</TooltipBody>
        </TooltipPopover>
      )}
    </TooltipContainer>
  );
};
