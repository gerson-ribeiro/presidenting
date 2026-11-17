import React, { useState, useEffect } from 'react';
import {
  HearingContainer,
  CourtBench,
  JudgeSpeechBubble,
  CourtSidesGrid,
  PartyPodium,
  PartySpeechBubble,
  PhaseTabs,
  PhaseTabItem,
  ArgumentCard,
  VerdictBanner,
} from './style';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';
import { formatCurrency } from '@/Shared/Utils/formatters';
import type {
  CourtHearingState,
  Lawsuit,
  Employee,
  DefenseArgumentOption,
} from '@/Shared/Types';
import {
  CLAIM_CATEGORY_CATALOG,
  DEFENSE_ARGUMENTS,
} from '@/Shared/Constants/lawsuitCatalog';
import { Gavel, HandCoins, ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';

export interface CourtHearingModalProps {
  isOpen: boolean;
  onClose: () => void;
  hearing: CourtHearingState | null;
  lawsuit: Lawsuit | null;
  assignedLawyerEmployee?: Employee | null;
  cash: number;
  onProposeSettlement: (lawsuitId: string, agreedAmount: number) => void;
  onRejectSettlementAndGoToDefense: (lawsuitId: string) => void;
  onSelectDefenseArgument: (lawsuitId: string, argument: DefenseArgumentOption) => void;
  onExecuteVerdict: (lawsuitId: string) => void;
}

export const CourtHearingModal: React.FC<CourtHearingModalProps> = ({
  isOpen,
  onClose,
  hearing,
  lawsuit,
  assignedLawyerEmployee,
  cash,
  onProposeSettlement,
  onRejectSettlementAndGoToDefense,
  onSelectDefenseArgument,
  onExecuteVerdict,
}) => {
  const claimInfo = lawsuit?.claimCategory
    ? CLAIM_CATEGORY_CATALOG[lawsuit.claimCategory]
    : CLAIM_CATEGORY_CATALOG.horas_extras;

  // Estado local para proposta de acordo
  const [offerAmount, setOfferAmount] = useState<number>(
    lawsuit ? Math.round(lawsuit.claimedAmount * (claimInfo.baseSettlementRatio || 0.5)) : 0
  );
  const [selectedArgumentId, setSelectedArgumentId] = useState<string>('arg_documental');

  useEffect(() => {
    if (isOpen && lawsuit) {
      setOfferAmount(Math.round(lawsuit.claimedAmount * (claimInfo.baseSettlementRatio || 0.5)));
      setSelectedArgumentId('arg_documental');
    }
  }, [isOpen, lawsuit?.id, lawsuit?.claimedAmount, claimInfo.baseSettlementRatio]);

  if (!isOpen || !hearing || !lawsuit) return null;

  const lawyerName =
    lawsuit.lawyerType === 'external'
      ? 'Dr. Valdomiro Ramos (Escritório Externo)'
      : lawsuit.lawyerType === 'president'
      ? 'O Próprio Presidente (Defesa Pessoal)'
      : assignedLawyerEmployee
      ? `${assignedLawyerEmployee.name} (${assignedLawyerEmployee.role})`
      : 'Defensor Designado';

  return (
    <PixelModal
      isOpen={isOpen}
      onClose={onClose}
      title={`AUDIÊNCIA TRT - ${lawsuit.employeeName.toUpperCase()}`}
      maxWidth="780px"
    >
      <HearingContainer>
        {/* Tracker das 3 fases da audiência */}
        <PhaseTabs>
          <PhaseTabItem
            $active={hearing.phase === 'conciliation'}
            $completed={hearing.phase === 'defense' || hearing.phase === 'verdict'}
          >
            1. TENTATIVA DE ACORDO
          </PhaseTabItem>
          <PhaseTabItem
            $active={hearing.phase === 'defense'}
            $completed={hearing.phase === 'verdict'}
          >
            2. DEPOIMENTOS & DEFESA
          </PhaseTabItem>
          <PhaseTabItem
            $active={hearing.phase === 'verdict'}
            $completed={lawsuit.status === 'verdict_given'}
          >
            3. SENTENÇA DO JUIZ IA
          </PhaseTabItem>
        </PhaseTabs>

        {/* Bancada do Juiz togado com martelo */}
        <CourtBench>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">👨‍⚖️</span>
              <div>
                <h3 className="font-pixel text-[11px] text-amber-300 flex items-center gap-1.5">
                  <Gavel size={14} />
                  Juiz do Trabalho IA - Dr. Clóvis Beviláqua Pixel
                </h3>
                <span className="font-screen text-[10px] text-slate-400">
                  Presidente da Mesa de Conciliação e Julgamento
                </span>
              </div>
            </div>
            <PixelBadge bg={claimInfo.badgeColor}>{claimInfo.badgeLabel}</PixelBadge>
          </div>

          <JudgeSpeechBubble>
            <strong>Despacho do Magistrado:</strong> "{hearing.judgeDialog}"
          </JudgeSpeechBubble>
        </CourtBench>

        {/* Bancadas Reclamante vs Reclamada */}
        <CourtSidesGrid>
          {/* Lado do Reclamante (Ex-colaborador) */}
          <PartyPodium $side="claimant">
            <div className="flex items-center gap-3">
              <PixelAvatar
                seed={lawsuit.exEmployeeSnapshot?.avatarSeed ?? 10}
                size={40}
              />
              <div className="min-w-0">
                <span className="font-pixel text-[10px] text-rose-300 block truncate">
                  {lawsuit.employeeName}
                </span>
                <span className="font-screen text-[9px] text-slate-400">
                  Reclamante CLT (Patrono Sindical)
                </span>
              </div>
            </div>
            <PartySpeechBubble>
              "{hearing.claimantDialog}"
            </PartySpeechBubble>
            <div className="bg-slate-950 p-2 text-[10px] font-mono border-l-2 border-rose-500">
              <span className="text-slate-400">Pedido Inicial: </span>
              <strong className="text-rose-400 font-bold">
                {formatCurrency(lawsuit.claimedAmount)}
              </strong>
            </div>
          </PartyPodium>

          {/* Lado da Empresa (Reclamada) */}
          <PartyPodium $side="defense">
            <div className="flex items-center gap-3">
              <span className="text-3xl p-1 bg-slate-950 border border-slate-700">🏢</span>
              <div className="min-w-0">
                <span className="font-pixel text-[10px] text-sky-300 block truncate">
                  {lawyerName}
                </span>
                <span className="font-screen text-[9px] text-slate-400">
                  Defesa da Empresa (Reclamada)
                </span>
              </div>
            </div>
            <PartySpeechBubble>
              "{hearing.companyDialog || 'Aguardando pronunciamento da defesa nos autos judiciais.'}"
            </PartySpeechBubble>
            <div className="bg-slate-950 p-2 text-[10px] font-mono border-l-2 border-sky-500 flex justify-between">
              <span className="text-slate-400">Saldo em Caixa:</span>
              <strong className={cash >= lawsuit.claimedAmount ? 'text-emerald-400' : 'text-amber-400'}>
                {formatCurrency(cash)}
              </strong>
            </div>
          </PartyPodium>
        </CourtSidesGrid>

        {/* CORPO INTERATIVO CONFORME A FASE */}
        {hearing.phase === 'conciliation' && (
          <div className="p-3 bg-slate-900 border border-slate-700 space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-pixel text-[11px]">
              <HandCoins size={14} />
              Tentativa de Conciliação Previa (Art. 764 CLT)
            </div>
            <p className="font-screen text-[11px] text-slate-300 leading-tight">
              O Juiz indaga se as partes desejam firmar acordo para extinguir a ação sem sentença. Caso aceito, o litígio encerra imediatamente, sem risco de reintegração.
            </p>

            <div className="bg-slate-950 p-2.5 border border-slate-800 space-y-1.5">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-400">Proposta de Acordo:</span>
                <span className="text-amber-400 font-bold text-xs">
                  {formatCurrency(offerAmount)} ({lawsuit.claimedAmount > 0 ? Math.round((offerAmount / lawsuit.claimedAmount) * 100) : 0}% do pedido)
                </span>
              </div>
              <input
                type="range"
                min={Math.round(lawsuit.claimedAmount * 0.15)}
                max={lawsuit.claimedAmount}
                step={200}
                value={offerAmount}
                onChange={(e) => setOfferAmount(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>Mínimo (15%)</span>
                <span>Recomendado (~50%)</span>
                <span>Total (100%)</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <PixelButton
                variant="primary"
                onClick={() => onProposeSettlement(lawsuit.id, offerAmount)}
                disabled={cash < offerAmount}
              >
                🤝 Oferecer Acordo de {formatCurrency(offerAmount)}
              </PixelButton>
              <PixelButton
                variant="secondary"
                onClick={() => onRejectSettlementAndGoToDefense(lawsuit.id)}
              >
                ⚖️ Recusar Acordo & Ir a Julgamento
              </PixelButton>
            </div>
          </div>
        )}

        {hearing.phase === 'defense' && (
          <div className="p-4 bg-slate-900 border border-slate-700 space-y-3">
            <div className="flex items-center gap-2 text-sky-300 font-pixel text-xs">
              <ShieldAlert size={16} />
              Escolha da Tese de Defesa & Sustentação Oral
            </div>
            <p className="font-screen text-xs text-slate-300">
              A conciliação restou infrutífera. Selecione a linha de argumentação jurídica que seu defensor apresentará perante o Juiz togado:
            </p>

            <div className="space-y-2">
              {DEFENSE_ARGUMENTS.map((arg) => (
                <ArgumentCard
                  key={arg.id}
                  $isSelected={selectedArgumentId === arg.id}
                  onClick={() => setSelectedArgumentId(arg.id)}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-pixel text-[11px] text-white">
                      {arg.title}
                    </span>
                    {selectedArgumentId === arg.id && (
                      <PixelBadge bg="#0284c7">SELECIONADA</PixelBadge>
                    )}
                  </div>
                  <p className="font-screen text-xs text-slate-300 leading-snug">
                    {arg.description}
                  </p>
                  <span className="font-mono text-[10px] text-amber-400">
                    {arg.riskReward}
                  </span>
                </ArgumentCard>
              ))}
            </div>

            <div className="pt-2">
              <PixelButton
                variant="primary"
                onClick={() => {
                  const chosen = DEFENSE_ARGUMENTS.find((a) => a.id === selectedArgumentId) || DEFENSE_ARGUMENTS[0];
                  onSelectDefenseArgument(lawsuit.id, chosen);
                }}
              >
                👨‍⚖️ Sustentar Tese perante o Juiz & Ouvir Sentença
              </PixelButton>
            </div>
          </div>
        )}

        {hearing.phase === 'verdict' && lawsuit.verdict && (
          <VerdictBanner
            $type={
              lawsuit.verdict.verdictType ||
              (lawsuit.verdict.indemnificationPaid === 0 ? 'improcedente' : 'procedente_parcial')
            }
          >
            <div className="flex items-center gap-2 font-pixel text-xs text-white">
              <Gavel size={16} className="text-amber-400 animate-bounce" />
              SENTENÇA TRANSITADA EM JULGADO:
              {lawsuit.verdict.verdictType === 'improcedente' && (
                <span className="text-emerald-400"> AÇÃO JULGADA IMPROCEDENTE (VITÓRIA DA EMPRESA)</span>
              )}
              {lawsuit.verdict.verdictType === 'procedente_parcial' && (
                <span className="text-amber-400"> PROCEDÊNCIA PARCIAL (INDENIZAÇÃO FIXADA)</span>
              )}
              {lawsuit.verdict.verdictType === 'procedente_total' && (
                <span className="text-rose-400"> PROCEDÊNCIA TOTAL (DERROTA PATRONAL)</span>
              )}
            </div>

            <p className="font-retro text-sm text-slate-200 bg-slate-950/70 p-3 border border-slate-700 italic">
              "{lawsuit.verdict.judgeNotes}"
            </p>

            <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3 border border-slate-800 font-mono text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Indenização e Custas a Pagar:</span>
                <strong className={lawsuit.verdict.indemnificationPaid === 0 ? 'text-emerald-400' : 'text-rose-400 text-sm'}>
                  {formatCurrency(lawsuit.verdict.indemnificationPaid)}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Ordem de Reintegração Obrigatória:</span>
                <strong className={lawsuit.verdict.reinstated ? 'text-rose-400 flex items-center gap-1 text-sm' : 'text-emerald-400 flex items-center gap-1'}>
                  {lawsuit.verdict.reinstated ? (
                    <>
                      <AlertTriangle size={14} /> REINTEGRADO AO QUADRO!
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={14} /> VÍNCULO EXTINTO
                    </>
                  )}
                </strong>
              </div>
            </div>

            {lawsuit.verdict.reinstated && (
              <div className="p-2.5 bg-rose-950/60 border border-rose-600 text-rose-200 font-screen text-xs flex items-center gap-2">
                <AlertTriangle size={16} className="shrink-0 text-rose-400" />
                <span>
                  <strong>Atenção:</strong> Por ordem da Justiça do Trabalho, {lawsuit.employeeName} deve retornar ao escritório imediatamente. Caso não haja mesa disponível, a empresa incorrerá em nova infração trabalhista!
                </span>
              </div>
            )}

            <div className="pt-2">
              <PixelButton
                variant="primary"
                onClick={() => onExecuteVerdict(lawsuit.id)}
              >
                📜 Cumprir Sentença & Fechar Autos
              </PixelButton>
            </div>
          </VerdictBanner>
        )}
      </HearingContainer>
    </PixelModal>
  );
};
