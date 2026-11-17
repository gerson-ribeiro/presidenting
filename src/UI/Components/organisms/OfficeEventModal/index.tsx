import React from 'react';
import type { OfficeEvent, OfficeEventChoice } from '@/Shared/Types';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import {
  EventContainer,
  EventHeader,
  EventIconBox,
  NarrativeBox,
  ChoiceList,
  ChoiceCard,
  ChoiceHeader,
  ChoiceTitle,
  ConsequenceBadge,
  EffectsContainer,
} from './style';
import { AlertTriangle, ArrowRight, ShieldAlert } from 'lucide-react';
import { formatCurrency } from '@/Shared/Utils/formatters';

export interface OfficeEventModalProps {
  event: OfficeEvent | null;
  hasIntuitionSkill?: boolean;
  onSelectChoice: (choice: OfficeEventChoice) => void;
}

export const OfficeEventModal: React.FC<OfficeEventModalProps> = ({
  event,
  hasIntuitionSkill = false,
  onSelectChoice,
}) => {
  if (!event) return null;

  const borderColor =
    event.severity === 'high' ? '#ef4444' : event.severity === 'medium' ? '#f59e0b' : '#38bdf8';

  const severityBadge =
    event.severity === 'high' ? (
      <PixelBadge variant="danger">
        <ShieldAlert size={10} className="mr-1 inline" /> CRÍTICO
      </PixelBadge>
    ) : event.severity === 'medium' ? (
      <PixelBadge variant="warning">
        <AlertTriangle size={10} className="mr-1 inline" /> MODERADO
      </PixelBadge>
    ) : (
      <PixelBadge variant="info">COTIDIANO</PixelBadge>
    );

  return (
    <PixelModal
      isOpen={!!event}
      title="⚠️ DILEMA DO ESCRITÓRIO: EVENTO CAÓTICO"
      borderColor={borderColor}
      maxWidth="660px"
    >
      <EventContainer>
        {/* CABEÇALHO DO EVENTO */}
        <EventHeader $severity={event.severity}>
          <EventIconBox>{event.icon}</EventIconBox>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-pixel text-xs text-white uppercase">{event.title}</h3>
              {severityBadge}
            </div>
            <p className="font-screen text-xs text-slate-300">
              Ocorrência não planejada durante o horário comercial. O tempo foi congelado para sua deliberação.
            </p>
          </div>
        </EventHeader>

        {/* DESCRIÇÃO NARRATIVA DO DILEMA */}
        <NarrativeBox>{event.situationDescription}</NarrativeBox>

        {/* LISTA DE OPÇÕES / DIRETRIZES PRESIDENCIAIS */}
        <div>
          <div className="font-pixel text-[10px] text-amber-400 mb-2 uppercase flex items-center gap-1.5">
            <ArrowRight size={12} />
            Selecione a Diretriz Executiva do Presidente:
          </div>

          <ChoiceList>
            {event.choices.map((choice) => {
              const isDanger = (choice.cost && choice.cost > 500) || choice.effects.breakRandomWorkstation || choice.effects.abortWorkshift;

              return (
                <ChoiceCard
                  key={choice.id}
                  $isDanger={!!isDanger}
                  onClick={() => onSelectChoice(choice)}
                >
                  <ChoiceHeader>
                    <ChoiceTitle>{choice.title}</ChoiceTitle>
                    {choice.cost !== undefined && choice.cost > 0 && (
                      <ConsequenceBadge $type="cost">
                        -{formatCurrency(choice.cost)}
                      </ConsequenceBadge>
                    )}
                  </ChoiceHeader>

                  <p className="font-screen text-xs text-slate-300 leading-normal">
                    {choice.description}
                  </p>

                  {hasIntuitionSkill && (
                    <EffectsContainer>
                      {choice.effects.moraleDelta !== undefined && (
                        <ConsequenceBadge $type={choice.effects.moraleDelta >= 0 ? 'buff' : 'debuff'}>
                          {choice.effects.moraleDelta >= 0 ? `+${choice.effects.moraleDelta}` : choice.effects.moraleDelta} Moral
                        </ConsequenceBadge>
                      )}

                      {choice.effects.energyDelta !== undefined && (
                        <ConsequenceBadge $type={choice.effects.energyDelta >= 0 ? 'buff' : 'debuff'}>
                          {choice.effects.energyDelta >= 0 ? `+${choice.effects.energyDelta}` : choice.effects.energyDelta} Energia
                        </ConsequenceBadge>
                      )}

                      {choice.effects.productivityDelta !== undefined && (
                        <ConsequenceBadge $type={choice.effects.productivityDelta >= 0 ? 'buff' : 'debuff'}>
                          {choice.effects.productivityDelta >= 0 ? `+${choice.effects.productivityDelta}` : choice.effects.productivityDelta} Produtividade
                        </ConsequenceBadge>
                      )}

                      {choice.effects.reputationDelta !== undefined && (
                        <ConsequenceBadge $type={choice.effects.reputationDelta >= 0 ? 'buff' : 'debuff'}>
                          {choice.effects.reputationDelta >= 0 ? `+${choice.effects.reputationDelta}` : choice.effects.reputationDelta} Reputação
                        </ConsequenceBadge>
                      )}

                      {choice.effects.cleanlinessDelta !== undefined && (
                        <ConsequenceBadge $type={choice.effects.cleanlinessDelta >= 0 ? 'buff' : 'debuff'}>
                          {choice.effects.cleanlinessDelta >= 0 ? `+${choice.effects.cleanlinessDelta}` : choice.effects.cleanlinessDelta} Limpeza
                        </ConsequenceBadge>
                      )}

                      {choice.effects.dramaDelta !== undefined && (
                        <ConsequenceBadge $type={choice.effects.dramaDelta <= 0 ? 'buff' : 'debuff'}>
                          {choice.effects.dramaDelta <= 0 ? `${choice.effects.dramaDelta}` : `+${choice.effects.dramaDelta}`} Drama
                        </ConsequenceBadge>
                      )}

                      {choice.effects.breakRandomWorkstation && (
                        <ConsequenceBadge $type="debuff">
                          ⚠️ Risco de Quebra de Computador
                        </ConsequenceBadge>
                      )}
                    </EffectsContainer>
                  )}
                </ChoiceCard>
              );
            })}
          </ChoiceList>
        </div>
      </EventContainer>
    </PixelModal>
  );
};
