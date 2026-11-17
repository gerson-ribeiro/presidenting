import React from 'react';
import { DialogueWrapper, EmployeeInfo, SpeechBubble, ChoiceOption, ToneTag } from './style';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';
import type { ActiveDialogue, DialogueChoice } from '@/Shared/Types';
import { getRoleTitle } from '@/Shared/Utils/formatters';
import { MessageSquareQuote } from 'lucide-react';

export interface DialogueModalProps {
  dialogue: ActiveDialogue | null;
  hasIntuitionSkill?: boolean;
  onSelectChoice: (choice: DialogueChoice) => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({
  dialogue,
  hasIntuitionSkill = false,
  onSelectChoice,
}) => {
  if (!dialogue) return null;

  return (
    <PixelModal
      isOpen={!!dialogue}
      title="DESPACHO PRESIDENCIAL: REUNIÃO INDIVIDUAL"
      borderColor="#0284c7"
      maxWidth="620px"
    >
      <DialogueWrapper>
        <EmployeeInfo>
          <PixelAvatar seed={dialogue.avatarSeed || 100} size={48} mood="normal" />
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-pixel text-xs text-white">{dialogue.employeeName}</h4>
              <PixelBadge bg="#1e3a8a">{getRoleTitle(dialogue.employeeRole)}</PixelBadge>
            </div>
            <p className="font-screen text-[10px] text-slate-400 mt-1">
              Perfil Psicológico Dominante: <span className="uppercase text-amber-400">{dialogue.triggerTrait}</span>
            </p>
          </div>
        </EmployeeInfo>

        <SpeechBubble>
          <MessageSquareQuote size={16} className="text-sky-400 inline mr-2" />
          {dialogue.situationText}
        </SpeechBubble>

        <div className="flex flex-col gap-2">
          <span className="font-pixel text-[10px] text-slate-400 uppercase">
            Selecione a Resposta do Presidente:
          </span>
          {dialogue.choices.map((choice) => (
            <ChoiceOption
              key={choice.id}
              $tone={choice.tone}
              onClick={() => onSelectChoice(choice)}
            >
              <div className="flex justify-between items-center">
                <ToneTag $tone={choice.tone}>{choice.tone}</ToneTag>
                {hasIntuitionSkill && choice.consequenceSummary && (
                  <span className="font-mono text-[11px] text-slate-400">
                    {choice.consequenceSummary}
                  </span>
                )}
              </div>
              <p className="font-retro text-base text-slate-200 mt-1">{choice.text}</p>
            </ChoiceOption>
          ))}
        </div>
      </DialogueWrapper>
    </PixelModal>
  );
};
