import React from 'react';
import type { ActiveMarketingCampaign, MarketingCampaignOption, Employee } from '@/Shared/Types';
import {
  MarketingContainer,
  ActiveCampaignBanner,
  CampaignGrid,
  CampaignCard,
  DelegationBox,
} from './style';
import { MARKETING_CAMPAIGN_OPTIONS } from '@/Shared/Constants/marketingCatalog';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelTooltip } from '@/UI/Components/atom/PixelTooltip';
import { Megaphone, TrendingUp, Users, CheckCircle2 } from 'lucide-react';

export interface MarketingHubProps {
  activeCampaign: ActiveMarketingCampaign | null;
  delegatedLeaderId: string | null;
  companyCash: number;
  eligibleLeaders: Employee[];
  onLaunchCampaign: (campaign: MarketingCampaignOption, delegatedLeaderId?: string | null) => void;
  onSetDelegation: (leaderId: string | null) => void;
}

export const MarketingHub: React.FC<MarketingHubProps> = ({
  activeCampaign,
  delegatedLeaderId,
  companyCash,
  eligibleLeaders,
  onLaunchCampaign,
  onSetDelegation,
}) => {
  const delegatedLeader = eligibleLeaders.find((l) => l.id === delegatedLeaderId);

  return (
    <MarketingContainer>
      {/* BANNER DE CAMPANHA ATIVA OU STATUS */}
      {activeCampaign ? (
        <ActiveCampaignBanner>
          <div className="flex items-center gap-3">
            <Megaphone className="text-emerald-400 animate-bounce" size={28} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-pixel text-sm text-emerald-300">
                  CAMPANHA ATIVA: {activeCampaign.name}
                </span>
                <PixelBadge variant="success">+{activeCampaign.salesBoostPercent}% VENDAS</PixelBadge>
              </div>
              <p className="font-screen text-xs text-slate-200 mt-1">
                A marca da sua empresa está em evidência no mercado! Impulsionando em +{activeCampaign.salesBoostPercent}% o fechamento de vendas comerciais a cada hora útil.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/90 p-3 border border-emerald-500/50">
            <div>
              <div className="font-pixel text-[10px] text-slate-400">DURAÇÃO RESTANTE</div>
              <div className="font-pixel text-sm text-emerald-400">
                {activeCampaign.daysRemaining} dia(s) restante(s)
              </div>
            </div>
            {delegatedLeader && (
              <>
                <div className="h-8 w-[1px] bg-slate-700" />
                <div>
                  <div className="font-pixel text-[10px] text-purple-400">GESTOR DE MARKETING</div>
                  <div className="font-pixel text-xs text-purple-300">
                    {delegatedLeader.name}
                  </div>
                </div>
              </>
            )}
          </div>
        </ActiveCampaignBanner>
      ) : (
        <div className="bg-slate-900/70 p-4 border border-slate-700 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Megaphone className="text-sky-400" size={24} />
            <div>
              <h3 className="font-pixel text-xs text-sky-300">NENHUMA CAMPANHA PUBLICITÁRIA ATIVA</h3>
              <p className="font-screen text-xs text-slate-300 mt-1">
                Invista em publicidade para acelerar as vendas comerciais da sua equipe. Escolha uma das estratégias abaixo.
              </p>
            </div>
          </div>
          <PixelTooltip
            title="Campanhas de Marketing"
            content="Campanhas aumentam temporariamente a atratividade da marca, multiplicando o volume de vendas de todos os produtos do catálogo!"
          />
        </div>
      )}

      {/* SELETOR DE DELEGAÇÃO DE MARKETING */}
      <DelegationBox>
        <div className="flex items-center gap-3">
          <Users className="text-purple-400" size={24} />
          <div>
            <h3 className="font-pixel text-xs text-purple-300">MODO DE GESTÃO DE MARKETING</h3>
            <p className="font-screen text-xs text-slate-300 mt-1">
              O Presidente pode tocar o marketing sozinho manualmente, ou delegar a gestão para um colaborador líder de Vendas ou Geral.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={delegatedLeaderId || ''}
            onChange={(e) => onSetDelegation(e.target.value ? e.target.value : null)}
            className="bg-slate-950 border border-purple-500 text-purple-200 font-pixel text-[11px] p-2 focus:outline-none cursor-pointer"
          >
            <option value="">👤 Gestão Manual (Presidente)</option>
            {eligibleLeaders.map((leader) => (
              <option key={leader.id} value={leader.id}>
                👔 Delegar a: {leader.name} ({leader.department})
              </option>
            ))}
          </select>
        </div>
      </DelegationBox>

      {/* GRID DE OPÇÕES DE CAMPANHA */}
      <CampaignGrid>
        {MARKETING_CAMPAIGN_OPTIONS.map((campaign) => {
          const isCurrentActive = activeCampaign?.id === campaign.id;
          const canAfford = companyCash >= campaign.cost;

          return (
            <CampaignCard key={campaign.id} $isActive={isCurrentActive}>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{campaign.icon}</span>
                    <span className="font-pixel text-[11px] text-amber-200">
                      {campaign.name}
                    </span>
                  </div>
                  <PixelBadge variant="success">+{campaign.salesBoostPercent}% Vendas</PixelBadge>
                </div>

                <p className="font-screen text-xs text-slate-300">
                  {campaign.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
                <div className="flex justify-between items-center font-screen text-xs">
                  <span className="text-slate-400">Duração:</span>
                  <span className="text-sky-300 font-pixel text-[10px]">
                    {campaign.durationDays} dias úteis
                  </span>
                </div>
                <div className="flex justify-between items-center font-screen text-xs">
                  <span className="text-slate-400">Custo Total:</span>
                  <span className="text-emerald-400 font-pixel text-[10px]">
                    {formatCurrency(campaign.cost)}
                  </span>
                </div>

                <div className="flex justify-end mt-1">
                  {isCurrentActive ? (
                    <div className="flex items-center gap-1 font-pixel text-[10px] text-emerald-400">
                      <CheckCircle2 size={12} /> VEICULANDO AGORA
                    </div>
                  ) : (
                    <PixelButton
                      variant={canAfford ? 'primary' : 'neutral'}
                      disabled={!canAfford || !!activeCampaign}
                      onClick={() => onLaunchCampaign(campaign, delegatedLeaderId)}
                    >
                      {activeCampaign ? (
                        'Já há campanha ativa'
                      ) : canAfford ? (
                        <>
                          <TrendingUp size={12} className="mr-1" />
                          Contratar ({formatCurrency(campaign.cost)})
                        </>
                      ) : (
                        'Caixa Insuficiente'
                      )}
                    </PixelButton>
                  )}
                </div>
              </div>
            </CampaignCard>
          );
        })}
      </CampaignGrid>
    </MarketingContainer>
  );
};
