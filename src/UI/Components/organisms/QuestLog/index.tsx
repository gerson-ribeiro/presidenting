import React, { useState } from 'react';
import type { Quest } from '@/Shared/Types';
import {
  QuestContainer,
  TabNavigation,
  TabButton,
  QuestBanner,
  QuestGrid,
  QuestCard,
  ProgressBarTrack,
  ProgressBarFill,
} from './style';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelTooltip } from '@/UI/Components/atom/PixelTooltip';
import { Award, Calendar, CheckCircle2, Sparkles, Target, Zap } from 'lucide-react';

export interface QuestLogProps {
  quests: Quest[];
  onClaimReward: (questId: string) => void;
  realDate: string;
  companyLevel: number;
  currentXp: number;
  xpToNextLevel: number;
}

export const QuestLog: React.FC<QuestLogProps> = ({
  quests,
  onClaimReward,
  realDate,
  companyLevel,
  currentXp,
  xpToNextLevel,
}) => {
  const [activeTab, setActiveTab] = useState<'milestone' | 'daily_real'>('milestone');

  const filteredQuests = quests.filter((q) => q.type === activeTab);
  const completedCount = filteredQuests.filter((q) => q.isCompleted).length;
  const totalCount = filteredQuests.length;

  return (
    <QuestContainer>
      <QuestBanner>
        <div className="flex items-center gap-3">
          <Award className="text-amber-400" size={28} />
          <div>
            <h2 className="font-pixel text-sm text-amber-300">
              CENTRO DE MISSÕES & DESAFIOS CORPORATIVOS
            </h2>
            <p className="font-screen text-xs text-slate-300 mt-1">
              No Presidenting, missões concedem <strong>XP para subir o nível da sua empresa</strong> e liberar <strong>Pontos de Habilidade do Presidente</strong>. Dinheiro no caixa só entra por vendas comerciais!
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-slate-900/80 p-3 border border-indigo-500/40">
          <div>
            <div className="font-pixel text-[10px] text-slate-400">NÍVEL ATUAL</div>
            <div className="font-pixel text-sm text-indigo-300">LVL {companyLevel}</div>
          </div>
          <div className="h-8 w-[1px] bg-slate-700" />
          <div>
            <div className="font-pixel text-[10px] text-slate-400">PROGRESSO XP</div>
            <div className="font-pixel text-xs text-emerald-400">
              {currentXp} / {xpToNextLevel} XP
            </div>
          </div>
        </div>
      </QuestBanner>

      <TabNavigation>
        <TabButton
          $isActive={activeTab === 'milestone'}
          onClick={() => setActiveTab('milestone')}
        >
          <Target size={14} />
          Jornada do Fundador (Marcos)
        </TabButton>
        <TabButton
          $isActive={activeTab === 'daily_real'}
          onClick={() => setActiveTab('daily_real')}
        >
          <Calendar size={14} />
          Desafios do Dia Real ({realDate})
        </TabButton>
        <div className="ml-auto flex items-center gap-2">
          <PixelTooltip
            title="Missões e Recompensas"
            content="Marcos guiam a fundação e maturação da sua empresa. Já os Desafios do Dia Real renovam a cada dia do calendário em que você joga no mundo real, garantindo fluxo contínuo de XP!"
          />
          <PixelBadge variant={completedCount === totalCount ? 'success' : 'info'}>
            {completedCount} / {totalCount} Concluídas
          </PixelBadge>
        </div>
      </TabNavigation>

      <QuestGrid>
        {filteredQuests.map((quest) => {
          const percent = Math.min(100, Math.round((quest.currentCount / quest.targetCount) * 100));

          return (
            <QuestCard
              key={quest.id}
              $isCompleted={quest.isCompleted}
              $isClaimed={quest.claimed}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-pixel text-[11px] text-amber-200">
                    {quest.title}
                  </span>
                  <PixelBadge variant="warning">
                    <Sparkles size={10} className="mr-1" />+{quest.xpReward} XP
                  </PixelBadge>
                </div>

                <p className="font-screen text-xs text-slate-300">
                  {quest.description}
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
                <div className="flex justify-between items-center font-pixel text-[9px]">
                  <span className="text-slate-400">Progresso</span>
                  <span className={quest.isCompleted ? 'text-emerald-400' : 'text-sky-300'}>
                    {quest.currentCount} / {quest.targetCount} ({percent}%)
                  </span>
                </div>

                <ProgressBarTrack>
                  <ProgressBarFill $percent={percent} $isCompleted={quest.isCompleted} />
                </ProgressBarTrack>

                <div className="mt-2 flex justify-end">
                  {quest.claimed ? (
                    <div className="flex items-center gap-1 font-pixel text-[10px] text-slate-500">
                      <CheckCircle2 size={12} className="text-emerald-600" />
                      RECOMPENSA RESGATADA
                    </div>
                  ) : quest.isCompleted ? (
                    <PixelButton
                      variant="success"
                      onClick={() => onClaimReward(quest.id)}
                      className="animate-pulse"
                    >
                      <Zap size={12} className="mr-1" />
                      Resgatar +{quest.xpReward} XP
                    </PixelButton>
                  ) : (
                    <span className="font-pixel text-[9px] text-slate-500 py-1">
                      EM ANDAMENTO
                    </span>
                  )}
                </div>
              </div>
            </QuestCard>
          );
        })}
      </QuestGrid>
    </QuestContainer>
  );
};
