import React, { useState } from 'react';
import {
  ModalContent,
  SummaryHeader,
  RatingScoreBox,
  ResponsesList,
  SurveyCard,
  FeedbackQuote,
  ImprovementTip,
  ActionsRow,
} from './style';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';
import type {
  SatisfactionSurveyReport,
  SatisfactionCategory,
  DepartmentType,
} from '@/Shared/Types';
import { getRoleTitle } from '@/Shared/Utils/formatters';
import {
  AlertTriangle,
  Flame,
  Lightbulb,
  RefreshCw,
  Star,
  UserX,
} from 'lucide-react';

export interface SatisfactionSurveyModalProps {
  isOpen: boolean;
  onClose: () => void;
  survey: SatisfactionSurveyReport | null;
  onRunNewSurvey: () => void;
  onRetaliateFire: (employeeId: string) => void;
  onCynicalTransfer: (employeeId: string, department: DepartmentType) => void;
}

const ALL_DEPARTMENTS: DepartmentType[] = [
  'Producao',
  'Vendas',
  'RH',
  'Financeiro',
  'Juridico',
  'TI',
  'Geral',
];

const getCategoryBadge = (category: SatisfactionCategory) => {
  switch (category) {
    case 'computador':
      return { label: '💻 MESA / COMPUTADOR', bg: '#2563eb' };
    case 'ar_condicionado':
      return { label: '❄️ AR CONDICIONADO', bg: '#0284c7' };
    case 'cafe_copa':
      return { label: '☕ CAFÉ & COPA', bg: '#d97706' };
    case 'salario':
      return { label: '💰 SALÁRIO DEFASADO', bg: '#059669' };
    case 'limpeza':
      return { label: '🧹 HIGIENE PREDIAL', bg: '#475569' };
    case 'chefia_toxica':
      return { label: '😈 CHEFIA TÓXICA / CASTIGO', bg: '#7f1d1d' };
    default:
      return { label: '🌟 CLIMA GERAL', bg: '#6b21a8' };
  }
};

export const SatisfactionSurveyModal: React.FC<SatisfactionSurveyModalProps> = ({
  isOpen,
  onClose,
  survey,
  onRunNewSurvey,
  onRetaliateFire,
  onCynicalTransfer,
}) => {
  const [transferTargetEmpId, setTransferTargetEmpId] = useState<string | null>(null);

  if (!survey) return null;

  const isToxic = survey.averageRating < 5.0;
  const isHealthy = survey.averageRating >= 7.5;

  return (
    <PixelModal
      isOpen={isOpen}
      onClose={onClose}
      title="📋 Pesquisa de Clima Organizacional & Satisfação Interna"
      maxWidth="840px"
      borderColor="#8b5cf6"
    >
      <ModalContent>
        {/* Header do Relatório com Média e Ação de Nova Pesquisa */}
        <SummaryHeader>
          <RatingScoreBox>
            <div className="w-14 h-14 bg-slate-950 border-2 border-purple-500 flex flex-col items-center justify-center shrink-0">
              <Star size={20} className="text-amber-400 fill-amber-400" />
              <span className="font-pixel text-xs text-white mt-0.5">
                {survey.averageRating.toFixed(1)}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-pixel text-sm text-purple-300">
                  Nota Média de Satisfação: {survey.averageRating.toFixed(1)} / 10
                </h3>
                <PixelBadge
                  bg={isToxic ? '#dc2626' : isHealthy ? '#059669' : '#d97706'}
                  className={isToxic ? 'animate-pulse' : ''}
                >
                  {survey.generalVerdict.toUpperCase()}
                </PixelBadge>
              </div>
              <p className="font-screen text-xs text-slate-400 mt-1">
                Apurado no Dia {survey.day} • {survey.totalResponses} colaboradores responderam o questionário anônimo.
              </p>
            </div>
          </RatingScoreBox>

          <div className="flex items-center gap-2">
            <PixelButton
              variant="primary"
              size="sm"
              onClick={onRunNewSurvey}
              title="Aplica novo formulário de RH para colher as impressões atuais da equipe"
            >
              <RefreshCw size={12} className="inline mr-1" />
              Rodar Nova Pesquisa (R$ 200)
            </PixelButton>
          </div>
        </SummaryHeader>

        {/* Banner Pedagógico & Humor Corporativo */}
        <div className="bg-purple-950/40 border border-purple-800/80 p-3 space-y-1.5 text-xs font-screen text-purple-200">
          <div className="flex items-center gap-2 text-purple-300 font-bold">
            <Lightbulb size={16} className="text-amber-400 shrink-0" />
            <span>Regras da Pesquisa: Gestão Humanizada vs Retaliação Patronal</span>
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            Nesta empresa <strong>não existe botão mágico para acatar</strong>. Você resolve os problemas organicamente no jogo comprando o que eles pedem: Ar Condicionado em Reformas, PCs mais velozes na Mobília, Cafeteira na Copa ou promovendo quem trabalha bem.
          </p>
          <p className="text-rose-300 text-[11px] leading-relaxed">
            <strong>Ou pratique canalhices de patrão:</strong> Se não gostou das críticas, demita o colaborador sumariamente (disparará processo no TRT por perseguição) ou transfira-o de castigo para outro setor dizendo a célebre frase cínica!
          </p>
        </div>

        {/* Lista de Respostas Individuais */}
        <ResponsesList>
          {survey.responses.map((resp) => {
            const catBadge = getCategoryBadge(resp.category);
            const isLowScore = resp.rating <= 4;
            const isHighScore = resp.rating >= 8;
            const isSelectingDept = transferTargetEmpId === resp.employeeId;

            return (
              <SurveyCard
                key={resp.employeeId}
                $isCritical={isLowScore}
                $isPositive={isHighScore}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-3">
                    <PixelAvatar seed={resp.avatarSeed} size={36} />
                    <div>
                      <span className="font-screen font-bold text-sm text-white block">
                        {resp.employeeName}
                      </span>
                      <span className="font-screen text-[10px] text-slate-400">
                        {getRoleTitle(resp.role)} • Setor: {resp.department}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <PixelBadge bg={catBadge.bg}>
                      {catBadge.label}
                    </PixelBadge>
                    <PixelBadge
                      bg={
                        resp.rating <= 3
                          ? '#be123c'
                          : resp.rating <= 6
                          ? '#d97706'
                          : '#059669'
                      }
                    >
                      NOTA {resp.rating}/10
                    </PixelBadge>
                  </div>
                </div>

                {/* Balão com o Feedback Real do Colaborador */}
                <FeedbackQuote>
                  &ldquo;{resp.feedbackText}&rdquo;
                </FeedbackQuote>

                {/* Dica de Resolução Orgânica */}
                <ImprovementTip>
                  <Lightbulb size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-sky-300">Como resolver no jogo: </strong>
                    <span>{resp.suggestedImprovement}</span>
                  </div>
                </ImprovementTip>

                {/* Seletor de Setor para Transferência Punitiva */}
                {isSelectingDept && (
                  <div className="bg-rose-950/90 border border-rose-600 p-3 space-y-2 mt-2 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <span className="font-pixel text-[10px] text-rose-300 flex items-center gap-1.5">
                        <Flame size={14} className="text-rose-400" />
                        Escolha o setor para transferir {resp.employeeName} de castigo:
                      </span>
                      <button
                        onClick={() => setTransferTargetEmpId(null)}
                        className="text-xs text-rose-400 hover:text-white"
                      >
                        ✕ Cancelar
                      </button>
                    </div>

                    <div className="bg-black/60 border border-rose-800/80 p-2 font-screen text-xs text-rose-200 italic">
                      &ldquo;Você estava infeliz no outro setor, te mudei pra esse pra ver se você se adapta!&rdquo;
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                      {ALL_DEPARTMENTS.filter((d) => d !== resp.department).map((dept) => (
                        <PixelButton
                          key={dept}
                          variant="danger"
                          size="sm"
                          onClick={() => {
                            onCynicalTransfer(resp.employeeId, dept);
                            setTransferTargetEmpId(null);
                          }}
                        >
                          Jogar em {dept}
                        </PixelButton>
                      ))}
                    </div>
                  </div>
                )}

                {/* Linha de Ações (Retaliação vs Orgânico) */}
                <ActionsRow>
                  <div>
                    {resp.isRetaliated ? (
                      <PixelBadge bg="#7c3aed">
                        ⚖️ DEMITIDO POR RETALIAÇÃO (PROCESSO NO TRT EM ABERTO)
                      </PixelBadge>
                    ) : resp.isPunished ? (
                      <PixelBadge bg="#b91c1c">
                        😈 TRANSFERIDO DE CASTIGO (PROTESTO & FALTAS ATIVAS)
                      </PixelBadge>
                    ) : isLowScore ? (
                      <span className="font-screen text-[10px] text-rose-400 flex items-center gap-1">
                        <AlertTriangle size={12} />
                        Nota baixa! Colaborador insatisfeito com a gestão.
                      </span>
                    ) : (
                      <span className="font-screen text-[10px] text-emerald-400 flex items-center gap-1">
                        ✓ Colaborador satisfeito com as condições de trabalho.
                      </span>
                    )}
                  </div>

                  {!resp.isRetaliated && !resp.isPunished && (
                    <div className="flex items-center gap-2">
                      <PixelButton
                        variant="warning"
                        size="sm"
                        onClick={() => setTransferTargetEmpId(resp.employeeId)}
                        title="Transferir o colaborador para outro departamento."
                      >
                        Mudar de Setor
                      </PixelButton>

                      <PixelButton
                        variant="danger"
                        size="sm"
                        onClick={() => onRetaliateFire(resp.employeeId)}
                        title="Demitir o colaborador da empresa."
                      >
                        <UserX size={12} className="inline mr-1" />
                        Demitir
                      </PixelButton>
                    </div>
                  )}
                </ActionsRow>
              </SurveyCard>
            );
          })}
        </ResponsesList>
      </ModalContent>
    </PixelModal>
  );
};
