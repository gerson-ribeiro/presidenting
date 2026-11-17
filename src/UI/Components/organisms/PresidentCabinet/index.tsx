import React, { useState } from 'react';
import type { PresidentCustomization, PresidentSkillId, PersonalAssetId, Quest } from '@/Shared/Types';
import {
  CabinetContainer,
  TabNavigation,
  TabButton,
  HeaderBanner,
  SkillGrid,
  SkillCard,
  AssetGrid,
  AssetCard,
  ProLaboreCard,
} from './style';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelTooltip } from '@/UI/Components/atom/PixelTooltip';
import { PRESIDENT_SKILLS_CATALOG } from '@/Shared/Constants/presidentSkillsCatalog';
import { PERSONAL_ASSETS_CATALOG } from '@/Shared/Constants/personalAssetsCatalog';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { QuestLog } from '@/UI/Components/organisms/QuestLog';
import {
  Crown,
  Sparkles,
  Wallet,
  ShoppingBag,
  Zap,
  CheckCircle2,
  Lock,
  DollarSign,
  Target,
} from 'lucide-react';

export interface PresidentCabinetProps {
  president: PresidentCustomization;
  companyLevel: number;
  currentXp: number;
  xpToNextLevel: number;
  skillPoints: number;
  unlockedSkills: PresidentSkillId[];
  personalCash: number;
  proLaboreMonthly: number;
  ownedAssets: PersonalAssetId[];
  companyCash?: number;
  quests?: Quest[];
  realDate?: string;
  defaultTab?: 'quests' | 'skills' | 'pro_labore' | 'assets';
  onUnlockSkill: (skillId: PresidentSkillId) => void;
  onSetProLabore: (monthlyAmount: number) => void;
  onBuyAsset: (assetId: PersonalAssetId, price: number, usePjCash?: boolean) => void;
  onClaimQuestReward?: (questId: string) => void;
}

export const PresidentCabinet: React.FC<PresidentCabinetProps> = ({
  president,
  companyLevel,
  currentXp,
  xpToNextLevel,
  skillPoints,
  unlockedSkills,
  personalCash,
  proLaboreMonthly,
  ownedAssets,
  companyCash = 0,
  quests,
  realDate = '',
  defaultTab = 'skills',
  onUnlockSkill,
  onSetProLabore,
  onBuyAsset,
  onClaimQuestReward,
}) => {
  const [activeTab, setActiveTab] = useState<'quests' | 'skills' | 'pro_labore' | 'assets'>(defaultTab);
  const [proLaboreInput, setProLaboreInput] = useState<number>(proLaboreMonthly);

  const dailyProLabore = Math.round(proLaboreMonthly / 22);
  const pendingQuestsCount = (quests || []).filter((q) => q.isCompleted && !q.claimed).length;

  return (
    <CabinetContainer>
      <HeaderBanner>
        <div className="flex items-center gap-4">
          <PixelAvatar customization={president} size={54} mood={president.mood || 'normal'} />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-pixel text-sm text-amber-300">
                {president.name} (Presidente Executivo)
              </h2>
              <PixelBadge variant="warning">
                <Crown size={12} className="mr-1" />
                LVL {companyLevel}
              </PixelBadge>
            </div>
            <p className="font-screen text-xs text-slate-300 mt-1">
              Gabinete da Presidência: Gerencie metas, habilidades de liderança corporativa, patrimônio pessoal e pró-labore.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-900/90 p-3 border border-amber-500/50">
          <div>
            <div className="font-pixel text-[10px] text-indigo-300">XP EXECUTIVO</div>
            <div className="font-pixel text-xs text-indigo-200 mt-0.5">
              {currentXp} / {xpToNextLevel}
            </div>
          </div>
          <div className="h-8 w-[1px] bg-slate-700" />
          <div>
            <div className="font-pixel text-[10px] text-amber-400">PONTOS DE HABILIDADE</div>
            <div className="font-pixel text-base text-yellow-300 flex items-center gap-1">
              <Zap size={14} />
              {skillPoints} Pts
            </div>
          </div>
          <div className="h-8 w-[1px] bg-slate-700" />
          <div>
            <div className="font-pixel text-[10px] text-emerald-400">CONTA FÍSICA PESSOAL</div>
            <div className="font-pixel text-sm text-emerald-300 flex items-center gap-1">
              <Wallet size={14} />
              {formatCurrency(personalCash)}
            </div>
          </div>
        </div>
      </HeaderBanner>

      <TabNavigation>
        <TabButton
          $isActive={activeTab === 'quests'}
          onClick={() => setActiveTab('quests')}
        >
          <Target size={14} />
          Metas & Missões {pendingQuestsCount > 0 ? `(🔴 ${pendingQuestsCount})` : ''}
        </TabButton>
        <TabButton
          $isActive={activeTab === 'skills'}
          onClick={() => setActiveTab('skills')}
        >
          <Zap size={14} />
          Árvore de Habilidades ({skillPoints} Pts)
        </TabButton>
        <TabButton
          $isActive={activeTab === 'pro_labore'}
          onClick={() => setActiveTab('pro_labore')}
        >
          <DollarSign size={14} />
          Pró-Labore & Conta Pessoal
        </TabButton>
        <TabButton
          $isActive={activeTab === 'assets'}
          onClick={() => setActiveTab('assets')}
        >
          <ShoppingBag size={14} />
          Boutique de Luxos ({ownedAssets.length} Adquiridos)
        </TabButton>
        <div className="ml-auto flex items-center gap-2">
          <PixelTooltip
            title="Gabinete do Presidente"
            content="Aqui você acompanha suas metas executivas, desenvolve competências de liderança e gerencia seus bens pessoais!"
          />
        </div>
      </TabNavigation>

      {/* SUB-ABA 1: METAS & MISSÕES */}
      {activeTab === 'quests' && quests && (
        <QuestLog
          quests={quests}
          onClaimReward={onClaimQuestReward || (() => {})}
          realDate={realDate}
          companyLevel={companyLevel}
          currentXp={currentXp}
          xpToNextLevel={xpToNextLevel}
        />
      )}

      {/* SUB-ABA 2: ÁRVORE DE HABILIDADES */}
      {activeTab === 'skills' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between bg-slate-900/60 p-3 border border-slate-700">
            <span className="font-screen text-xs text-slate-300">
              Desbloqueie competências de liderança para influenciar as regras do jogo. A cada subida de nível, você ganha 1 Ponto de Habilidade!
            </span>
            <PixelBadge variant={skillPoints > 0 ? 'success' : 'neutral'}>
              {skillPoints > 0 ? `${skillPoints} Ponto(s) Disponível(is)` : 'Sem Pontos Disponíveis'}
            </PixelBadge>
          </div>

          <SkillGrid>
            {PRESIDENT_SKILLS_CATALOG.map((skill) => {
              const isUnlocked = unlockedSkills.includes(skill.id);
              const canUnlock = !isUnlocked && skillPoints >= skill.costPoints;

              return (
                <SkillCard key={skill.id} $isUnlocked={isUnlocked}>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{skill.icon}</span>
                        <div>
                          <span className="font-pixel text-[11px] text-amber-200 block">
                            {skill.name}
                          </span>
                          <span className="font-screen text-[10px] text-slate-400">
                            Tier {skill.tier} • Requer {skill.costPoints} Ponto(s)
                          </span>
                        </div>
                      </div>
                      {isUnlocked ? (
                        <PixelBadge variant="success">DESBLOQUEADO</PixelBadge>
                      ) : (
                        <PixelBadge variant="warning">{skill.costPoints} PTS</PixelBadge>
                      )}
                    </div>

                    <p className="font-screen text-xs text-slate-300">
                      {skill.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
                    <div className="font-screen text-xs text-emerald-300">
                      <strong>Efeito Ativo:</strong> {skill.effectSummary}
                    </div>

                    <div className="flex justify-end mt-1">
                      {isUnlocked ? (
                        <div className="flex items-center gap-1 font-pixel text-[10px] text-emerald-400">
                          <CheckCircle2 size={12} /> HABILIDADE ATIVA
                        </div>
                      ) : (
                        <PixelButton
                          variant={canUnlock ? 'gold' : 'neutral'}
                          disabled={!canUnlock}
                          onClick={() => onUnlockSkill(skill.id)}
                        >
                          {canUnlock ? (
                            <>
                              <Sparkles size={12} className="inline mr-1" />
                              Desbloquear ({skill.costPoints} Pts)
                            </>
                          ) : (
                            <>
                              <Lock size={12} className="inline mr-1" />
                              Pontos Insuficientes
                            </>
                          )}
                        </PixelButton>
                      )}
                    </div>
                  </div>
                </SkillCard>
              );
            })}
          </SkillGrid>
        </div>
      )}

      {/* SUB-ABA 3: PRÓ-LABORE & CONTA PESSOAL */}
      {activeTab === 'pro_labore' && (
        <ProLaboreCard>
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-pixel text-xs text-sky-300">
                GESTÃO DO PRÓ-LABORE EXECUTIVO
              </h3>
              <p className="font-screen text-xs text-slate-300 mt-1">
                Remuneração executiva transferida do caixa operacional da empresa diretamente para a sua conta física (PF).
              </p>
            </div>
            <div className="text-right">
              <span className="font-pixel text-[10px] text-slate-400 block">
                VALOR DIÁRIO CLT EQUIVALENTE
              </span>
              <span className="font-pixel text-sm text-emerald-400">
                {formatCurrency(dailyProLabore)} / dia útil
              </span>
              <span className="font-screen text-[10px] text-slate-400 block">
                Debitado às 18:00 no encerramento
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 bg-slate-900/80 p-4 border border-slate-800">
            <label className="font-pixel text-[10px] text-slate-300 flex items-center justify-between">
              <span>PRÓ-LABORE MENSAL</span>
              <span className="text-amber-300">{formatCurrency(proLaboreInput)}</span>
            </label>

            <input
              type="range"
              min={0}
              max={30000}
              step={500}
              value={proLaboreInput}
              onChange={(e) => setProLaboreInput(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />

            <div className="flex justify-between items-center mt-2">
              <span className="font-screen text-xs text-slate-400">
                ⚠️ Retiradas muito altas consom o capital de giro da firma. Ajuste com prudência!
              </span>
              <PixelButton
                variant="primary"
                onClick={() => onSetProLabore(proLaboreInput)}
                disabled={proLaboreInput === proLaboreMonthly}
              >
                Confirmar Novo Pró-Labore
              </PixelButton>
            </div>
          </div>
        </ProLaboreCard>
      )}

      {/* SUB-ABA 4: BOUTIQUE DE LUXOS & PATRIMÔNIO PESSOAL */}
      {activeTab === 'assets' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between bg-slate-900/60 p-3 border border-slate-700">
            <span className="font-screen text-xs text-slate-300">
              Itens exclusivos comprados com sua <strong>Conta Pessoal ({formatCurrency(personalCash)})</strong> ou diretamente com o <strong>Caixa da Empresa ({formatCurrency(companyCash)})</strong>.
            </span>
          </div>

          <AssetGrid>
            {PERSONAL_ASSETS_CATALOG.map((asset) => {
              const isOwned = ownedAssets.includes(asset.id);
              const canAffordPersonal = !isOwned && personalCash >= asset.price;
              const canAffordCompany = !isOwned && companyCash >= asset.price;

              return (
                <AssetCard key={asset.id} $isOwned={isOwned}>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{asset.icon}</span>
                        <div>
                          <span className="font-pixel text-[11px] text-amber-200 block">
                            {asset.name}
                          </span>
                          <span className="font-pixel text-[10px] text-emerald-400">
                            {formatCurrency(asset.price)}
                          </span>
                        </div>
                      </div>
                      {isOwned && <PixelBadge variant="success">ADQUIRIDO</PixelBadge>}
                    </div>

                    <p className="font-screen text-xs text-slate-300">
                      {asset.description}
                    </p>

                    <p className="font-screen text-[11px] text-amber-300/90 italic bg-slate-950 p-2 border border-slate-800/80">
                      &ldquo;{asset.narrativeDescription}&rdquo;
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
                    <div className="font-screen text-xs text-emerald-300">
                      <strong>Bônus do Item:</strong> {asset.perkSummary}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 mt-1">
                      {isOwned ? (
                        <div className="flex items-center gap-1 font-pixel text-[10px] text-emerald-400">
                          <CheckCircle2 size={12} /> EM POSSE DO PRESIDENTE
                        </div>
                      ) : (
                        <>
                          <PixelButton
                            variant={canAffordPersonal ? 'success' : 'neutral'}
                            size="sm"
                            disabled={!canAffordPersonal}
                            onClick={() => onBuyAsset(asset.id, asset.price, false)}
                          >
                            {canAffordPersonal ? (
                              `Comprar PF (${formatCurrency(asset.price)})`
                            ) : (
                              'Saldo PF Insuficiente'
                            )}
                          </PixelButton>

                          <PixelButton
                            variant={canAffordCompany ? 'danger' : 'neutral'}
                            size="sm"
                            disabled={!canAffordCompany}
                            onClick={() => onBuyAsset(asset.id, asset.price, true)}
                            title="Pagar diretamente com o dinheiro do caixa da empresa"
                          >
                            {canAffordCompany ? (
                              `Pagar com Caixa PJ (${formatCurrency(asset.price)})`
                            ) : (
                              'Caixa PJ Insuficiente'
                            )}
                          </PixelButton>
                        </>
                      )}
                    </div>
                  </div>
                </AssetCard>
              );
            })}
          </AssetGrid>
        </div>
      )}
    </CabinetContainer>
  );
};
