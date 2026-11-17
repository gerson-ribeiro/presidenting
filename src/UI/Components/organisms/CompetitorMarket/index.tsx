import React, { useState } from 'react';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { formatCurrency } from '@/Shared/Utils/formatters';
import type {
  CompetitorCompany,
  StockHolding,
  ActiveConsultingContract,
  PublicTender,
  Employee,
  MacroeconomicShock,
} from '@/Shared/Types';
import {
  MarketContainer,
  MarketHeader,
  MarketTitle,
  SubNavigation,
  SubNavButton,
  SummaryGrid,
  SummaryCard,
  SummaryCardLabel,
  SummaryCardValue,
  CompanyGrid,
  CompanyCard,
  CompanyCardHeader,
  CompanyName,
  PriceBanner,
  PriceValue,
  PriceVariation,
  KeyStaffContainer,
  TradingBox,
  DemandCard,
  ActiveContractCard,
  TenderCard,
  ActiveTenderCard,
  TakeoverCard,
  ControlBar,
  ControlProgress,
  EspionageCard,
} from './style';
import {
  TrendingUp,
  TrendingDown,
  Briefcase,
  Users,
  AlertCircle,
  Clock,
  CheckCircle2,
  PieChart,
  Building,
  ShieldAlert,
  FileText,
  Crown,
  Eye,
} from 'lucide-react';
import type { CorporateEspionageReport } from '@/Shared/Types';
import { calculateOwnershipPercentage, getOwnershipTier } from '@/GameEngine/Market/marketEngine';

export interface CompetitorMarketProps {
  competitors: CompetitorCompany[];
  portfolio: Record<string, StockHolding>;
  activeConsulting: ActiveConsultingContract[];
  cash: number;
  employees: Employee[];
  tenders?: PublicTender[];
  activeTenders?: PublicTender[];
  companyReputation?: number;
  totalTakeoverProfitsEarned?: number;
  espionageReports?: CorporateEspionageReport[];
  activeMacroShock?: MacroeconomicShock | null;
  onBuyStock: (companyId: string, shares: number, price: number) => void;
  onSellStock: (companyId: string, shares: number, price: number) => void;
  onSignConsultingContract: (companyId: string, employeeId: string, employeeName: string) => void;
  onCancelConsultingContract: (contractId: string) => void;
  onBidPublicTender?: (tenderId: string) => void;
  onCancelPublicTender?: (tenderId: string) => void;
  onTakeoverAsSubsidiary?: (companyId: string, appointedLeaderId?: string | null) => void;
  onMergeCompetitor?: (companyId: string) => void;
  onLiquidateCompetitor?: (companyId: string) => void;
  onBuyEspionageReport?: (companyId: string) => void;
  onOpenNewspaper: () => void;
}

export const CompetitorMarket: React.FC<CompetitorMarketProps> = ({
  competitors,
  portfolio,
  activeConsulting,
  cash,
  employees,
  tenders = [],
  activeTenders = [],
  companyReputation = 50,
  totalTakeoverProfitsEarned = 0,
  espionageReports = [],
  activeMacroShock,
  onBuyStock,
  onSellStock,
  onSignConsultingContract,
  onCancelConsultingContract,
  onBidPublicTender,
  onCancelPublicTender,
  onTakeoverAsSubsidiary,
  onMergeCompetitor,
  onLiquidateCompetitor,
  onBuyEspionageReport,
  onOpenNewspaper,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'stocks' | 'consulting' | 'licitacoes' | 'portfolio' | 'takeover'>('stocks');
  const [selectedSector, setSelectedSector] = useState<string>('Todos');
  const [tradeShares, setTradeShares] = useState<Record<string, number>>({});
  const [selectedConsultantForCompany, setSelectedConsultantForCompany] = useState<Record<string, string>>({});
  const [appointedLeaders, setAppointedLeaders] = useState<Record<string, string>>({});

  // Setores disponíveis
  const sectors = ['Todos', 'Tecnologia', 'Varejo', 'Consultoria', 'Indústria', 'Finanças', 'Energia', 'Construção', 'Saúde'];

  const filteredCompetitors = selectedSector === 'Todos'
    ? competitors
    : competitors.filter((c) => c.sector === selectedSector);

  // Cálculos do Portfólio
  let totalInvested = 0;
  let currentPortfolioValue = 0;
  const holdings = Object.values(portfolio).filter((h) => h.sharesCount > 0);

  holdings.forEach((h) => {
    const comp = competitors.find((c) => c.id === h.companyId);
    if (comp) {
      totalInvested += h.totalInvested;
      currentPortfolioValue += h.sharesCount * comp.stockPrice;
    }
  });

  const totalProfitLoss = currentPortfolioValue - totalInvested;
  const totalProfitLossPct = totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;

  // Total de receita diária de consultoria ativa
  const dailyConsultingRevenue = activeConsulting.reduce((acc, c) => acc + c.dailyPayment, 0);

  // Total de receita diária de licitações públicas ativas
  const dailyTenderRevenue = activeTenders.reduce((acc, t) => acc + t.dailyRevenue, 0);

  // Lucros diários de subsidiárias controladas via M&A
  const controlledSubsidiaries = competitors.filter((c) => c.takeoverStatus === 'subsidiary');
  const dailySubsidiaryProfits = controlledSubsidiaries.reduce((acc, c) => acc + (c.subsidiaryProfitDaily || 0), 0);

  // IDs dos colaboradores já alocados em consultorias
  const assignedEmployeeIds = new Set(activeConsulting.map((c) => c.assignedEmployeeId));

  const getSharesInput = (companyId: string) => tradeShares[companyId] || 10;
  const setSharesInput = (companyId: string, val: number) => {
    setTradeShares((prev) => ({ ...prev, [companyId]: Math.max(1, val) }));
  };

  return (
    <MarketContainer>
      <MarketHeader>
        <div>
          <MarketTitle>
            <TrendingUp size={20} className="text-sky-400" />
            Mercado Corporativo & Concorrentes
          </MarketTitle>
          <span className="font-screen text-xs text-slate-400 mt-1 block">
            Bolsa de Valores B3-Pixel • Consultoria B2B • M&A e Takeover Hostil • Licitações Públicas
          </span>
        </div>

        <PixelButton variant="warning" onClick={onOpenNewspaper}>
          🗞️ Ler Gazeta dos Negócios
        </PixelButton>
      </MarketHeader>

      {/* Grid de Resumo Financeiro do Mercado */}
      <SummaryGrid>
        <SummaryCard>
          <SummaryCardLabel>Caixa Disponível</SummaryCardLabel>
          <SummaryCardValue $variant={cash < 0 ? 'negative' : 'positive'}>
            {formatCurrency(cash)}
          </SummaryCardValue>
        </SummaryCard>

        <SummaryCard>
          <SummaryCardLabel>Patrimônio em Ações</SummaryCardLabel>
          <SummaryCardValue>{formatCurrency(currentPortfolioValue)}</SummaryCardValue>
        </SummaryCard>

        <SummaryCard>
          <SummaryCardLabel>Retorno da Carteira</SummaryCardLabel>
          <SummaryCardValue $variant={totalProfitLoss >= 0 ? 'positive' : 'negative'}>
            {totalProfitLoss >= 0 ? '+' : ''}
            {formatCurrency(totalProfitLoss)} ({totalProfitLossPct >= 0 ? '+' : ''}
            {totalProfitLossPct.toFixed(1)}%)
          </SummaryCardValue>
        </SummaryCard>

        <SummaryCard>
          <SummaryCardLabel>Holding M&A (Subsidiárias)</SummaryCardLabel>
          <SummaryCardValue $variant={dailySubsidiaryProfits > 0 ? 'positive' : 'neutral'}>
            +{formatCurrency(dailySubsidiaryProfits)}/dia ({controlledSubsidiaries.length})
          </SummaryCardValue>
        </SummaryCard>

        <SummaryCard>
          <SummaryCardLabel>Receita Diária de Contratos</SummaryCardLabel>
          <SummaryCardValue $variant={dailyConsultingRevenue + dailyTenderRevenue > 0 ? 'positive' : 'neutral'}>
            {formatCurrency(dailyConsultingRevenue + dailyTenderRevenue)}/dia
          </SummaryCardValue>
        </SummaryCard>
      </SummaryGrid>

      {/* Navegação Secundária */}
      <SubNavigation>
        <SubNavButton
          $isActive={activeSubTab === 'stocks'}
          onClick={() => setActiveSubTab('stocks')}
        >
          <TrendingUp size={14} />
          Bolsa de Valores & Concorrentes ({competitors.length})
        </SubNavButton>

        <SubNavButton
          $isActive={activeSubTab === 'takeover'}
          onClick={() => setActiveSubTab('takeover')}
        >
          <Crown size={14} className={controlledSubsidiaries.length > 0 ? 'text-amber-400' : ''} />
          🏢 M&A & Takeover Hostil ({controlledSubsidiaries.length > 0 ? `${controlledSubsidiaries.length} controladas` : '51%+'})
        </SubNavButton>

        <SubNavButton
          $isActive={activeSubTab === 'consulting'}
          onClick={() => setActiveSubTab('consulting')}
        >
          <Briefcase size={14} />
          Consultorias Corporativas ({activeConsulting.length})
        </SubNavButton>

        <SubNavButton
          $isActive={activeSubTab === 'licitacoes'}
          onClick={() => setActiveSubTab('licitacoes')}
        >
          <Building size={14} />
          Licitações Públicas ({activeTenders.length})
        </SubNavButton>

        <SubNavButton
          $isActive={activeSubTab === 'portfolio'}
          onClick={() => setActiveSubTab('portfolio')}
        >
          <PieChart size={14} />
          Minha Carteira ({holdings.length})
        </SubNavButton>
      </SubNavigation>

      {/* ABA 1: BOLSA DE VALORES & CONCORRENTES */}
      {activeSubTab === 'stocks' && (
        <div>
          {/* Filtro por Setor */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 items-center">
            <span className="font-screen text-xs text-slate-400">Filtrar Setor:</span>
            {sectors.map((sector) => (
              <button
                key={sector}
                onClick={() => setSelectedSector(sector)}
                className={`font-screen text-xs px-2.5 py-1 border transition-colors ${
                  selectedSector === sector
                    ? 'bg-sky-600 text-white border-sky-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {sector}
              </button>
            ))}
          </div>

          <CompanyGrid>
            {filteredCompetitors.map((comp) => {
              const diff = comp.stockPrice - comp.stockPriceYesterday;
              const diffPct =
                comp.stockPriceYesterday > 0
                  ? (diff / comp.stockPriceYesterday) * 100
                  : 0;
              const isPositive = diff >= 0;
              const currentHolding = portfolio[comp.id];
              const sharesQty = getSharesInput(comp.id);
              const totalCost = sharesQty * comp.stockPrice;
              const canAfford = cash >= totalCost;

              return (
                <CompanyCard key={comp.id}>
                  <CompanyCardHeader>
                    <div>
                      <div className="flex items-center gap-2">
                        <CompanyName>{comp.name}</CompanyName>
                        <span className="font-screen text-xs font-bold text-sky-400 bg-sky-950 px-1.5 py-0.5 border border-sky-800">
                          {comp.ticker}
                        </span>
                      </div>
                      <span className="font-screen text-[10px] text-slate-400">
                        {comp.sector} • Valuation: {formatCurrency(comp.valuation)}
                      </span>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-1">
                        {comp.complianceStatus === 'investigada' && (
                          <PixelBadge bg="#b91c1c">
                            ⚠️ SOB AUDITORIA
                          </PixelBadge>
                        )}
                        {comp.complianceStatus === 'cancelada_publicamente' && (
                          <PixelBadge bg="#7f1d1d">
                            🚫 INADIMPLENTE
                          </PixelBadge>
                        )}
                        {comp.complianceStatus === 'idonea' && (
                          <PixelBadge bg="#047857">
                            ✓ REGULAR
                          </PixelBadge>
                        )}
                      </div>
                      <PixelBadge bg={comp.reputation > 80 ? '#059669' : comp.reputation > 50 ? '#0284c7' : '#e11d48'}>
                        Reputação {comp.reputation}/100
                      </PixelBadge>
                      {activeMacroShock && activeMacroShock.daysRemaining > 0 && (activeMacroShock.sector === 'Geral' || activeMacroShock.sector === comp.sector) && (
                        <PixelBadge bg="#7f1d1d">
                          {activeMacroShock.icon} IMPACTADA PELA CRISE
                        </PixelBadge>
                      )}
                    </div>
                  </CompanyCardHeader>

                  <p className="font-vt323 text-sm text-slate-300 m-0">
                    {comp.description}
                  </p>

                  {/* Alertas de Risco Corporativo & Auditoria */}
                  {comp.scandalDescription && (
                    <div className="bg-rose-950/70 border border-rose-800 p-2 font-screen text-[10px] text-rose-200">
                      <div className="flex items-center gap-1 font-bold text-rose-300">
                        <ShieldAlert size={12} /> Alerta de Risco Corporativo:
                      </div>
                      <p className="mt-0.5 m-0">{comp.scandalDescription}</p>
                      {comp.riskPenaltyNotice && (
                        <div className="text-amber-300 font-bold mt-1">
                          {comp.riskPenaltyNotice}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Cotação Atual e Variação Diária */}
                  <PriceBanner>
                    <div>
                      <span className="font-screen text-[10px] text-slate-400 block">
                        Cotação Atual
                      </span>
                      <PriceValue>{formatCurrency(comp.stockPrice)}</PriceValue>
                    </div>
                    <div className="text-right">
                      <span className="font-screen text-[10px] text-slate-400 block">
                        Variação Diária
                      </span>
                      <PriceVariation $isPositive={isPositive}>
                        {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        {isPositive ? '+' : ''}
                        {diffPct.toFixed(1)}% ({isPositive ? '+' : ''}
                        {formatCurrency(diff)})
                      </PriceVariation>
                    </div>
                  </PriceBanner>

                  {/* Histórico Recente de Preços */}
                  {comp.priceHistory && comp.priceHistory.length > 0 && (
                    <div className="font-screen text-[10px] text-slate-400">
                      <span>Últimos pregões: </span>
                      <span className="text-slate-300">
                        {comp.priceHistory.map((p) => formatCurrency(p)).join(' ➔ ')}
                      </span>
                    </div>
                  )}

                  {/* Equipe / Colaboradores Chave da Concorrente */}
                  <KeyStaffContainer>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-screen text-[10px] text-sky-300 font-bold flex items-center gap-1">
                        <Users size={12} />
                        Quadro Notável ({comp.employeesCount} funcionários)
                      </span>
                    </div>
                    <div className="space-y-1">
                      {comp.keyEmployees.map((emp) => (
                        <div
                          key={emp.id}
                          className="flex justify-between items-center text-[10px] text-slate-300"
                        >
                          <span>{emp.name} ({emp.role})</span>
                          <span className="text-amber-400">★ {emp.competence} Comp.</span>
                        </div>
                      ))}
                    </div>
                  </KeyStaffContainer>

                  {/* Posição do Jogador */}
                  {currentHolding && currentHolding.sharesCount > 0 && (
                    <div className="bg-sky-950/60 border border-sky-800 p-2 font-screen text-xs text-sky-200">
                      <div className="flex justify-between">
                        <span>Você possui:</span>
                        <strong>{currentHolding.sharesCount} ações</strong>
                      </div>
                      <div className="flex justify-between text-[10px] text-sky-300 mt-0.5">
                        <span>Valor Atual: {formatCurrency(currentHolding.sharesCount * comp.stockPrice)}</span>
                        <span>Preço Médio: {formatCurrency(currentHolding.averagePrice)}</span>
                      </div>
                    </div>
                  )}

                  {/* Painel de Negociação de Ações */}
                  <TradingBox>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-screen text-xs text-slate-300">Quantidade:</span>
                      <div className="flex gap-1">
                        {[10, 50, 100].map((qty) => (
                          <button
                            key={qty}
                            onClick={() => setSharesInput(comp.id, qty)}
                            className={`px-2 py-0.5 font-screen text-[10px] border ${
                              sharesQty === qty
                                ? 'bg-sky-600 text-white border-sky-400'
                                : 'bg-slate-700 text-slate-300 border-slate-600'
                            }`}
                          >
                            +{qty}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs font-screen text-slate-300">
                      <span>Custo Total:</span>
                      <strong className={canAfford ? 'text-emerald-400' : 'text-rose-400'}>
                        {formatCurrency(totalCost)}
                      </strong>
                    </div>

                    <div className="flex gap-2 mt-1">
                      <PixelButton
                        variant={canAfford ? 'success' : 'secondary'}
                        disabled={!canAfford}
                        onClick={() => onBuyStock(comp.id, sharesQty, comp.stockPrice)}
                        className="flex-1"
                      >
                        Comprar ({sharesQty})
                      </PixelButton>

                      {currentHolding && currentHolding.sharesCount > 0 && (
                        <PixelButton
                          variant="danger"
                          onClick={() =>
                            onSellStock(
                              comp.id,
                              Math.min(sharesQty, currentHolding.sharesCount),
                              comp.stockPrice
                            )
                          }
                          className="flex-1"
                        >
                          Vender ({Math.min(sharesQty, currentHolding.sharesCount)})
                        </PixelButton>
                      )}
                    </div>
                  </TradingBox>
                </CompanyCard>
              );
            })}
          </CompanyGrid>
        </div>
      )}

      {/* ABA 2: CONSULTORIAS CORPORATIVAS */}
      {activeSubTab === 'consulting' && (
        <div>
          <div className="bg-slate-900 border border-slate-800 p-4 mb-6">
            <h3 className="font-press text-xs text-amber-300 mb-2 flex items-center gap-2">
              <Briefcase size={16} />
              Programa de Consultoria Externa B2B
            </h3>
            <p className="font-vt323 text-base text-slate-300 m-0">
              Aloque seus melhores talentos para prestar serviços especializados para grandes corporações.
              Enquanto estiverem alocados, sua empresa recebe honorários diários garantidos no caixa e o colaborador
              ganha experiência valiosa! Cuidado com empresas investigadas: o pagamento é maior, mas traz riscos de reputação.
            </p>
          </div>

          {/* Contratos Ativos */}
          <div className="mb-8">
            <h4 className="font-press text-xs text-sky-400 mb-3 flex items-center gap-2">
              <Clock size={14} />
              Contratos em Andamento ({activeConsulting.length})
            </h4>

            {activeConsulting.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 p-6 text-center text-slate-400 font-screen text-xs">
                Nenhum consultor alocado no momento. Veja as demandas abertas abaixo!
              </div>
            ) : (
              activeConsulting.map((contract) => (
                <ActiveContractCard key={contract.id}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-press text-xs text-white">
                        {contract.companyName}
                      </span>
                      <PixelBadge bg="#059669">EM ANDAMENTO</PixelBadge>
                    </div>
                    <div className="font-screen text-xs text-sky-200 mt-1">
                      Projeto: <strong>{contract.title}</strong>
                    </div>
                    <div className="font-screen text-[10px] text-slate-300 mt-0.5">
                      Consultor Alocado: <strong className="text-amber-300">{contract.assignedEmployeeName}</strong> •{' '}
                      Honorários: <strong className="text-emerald-400">{formatCurrency(contract.dailyPayment)}/dia</strong> •{' '}
                      Dias restantes: <strong className="text-sky-300">{contract.daysRemaining} dias</strong>
                    </div>
                  </div>

                  <PixelButton
                    variant="danger"
                    size="sm"
                    onClick={() => onCancelConsultingContract(contract.id)}
                  >
                    Rescindir / Recolher
                  </PixelButton>
                </ActiveContractCard>
              ))
            )}
          </div>

          {/* Demandas Disponíveis das Concorrentes */}
          <div>
            <h4 className="font-press text-xs text-emerald-400 mb-3 flex items-center gap-2">
              <CheckCircle2 size={14} />
              Demandas e RFPs Abertas no Mercado
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {competitors
                .filter((c) => c.consultingDemand)
                .map((comp) => {
                  const demand = comp.consultingDemand!;
                  const eligibleEmployees = employees.filter(
                    (e) =>
                      !assignedEmployeeIds.has(e.id) &&
                      (e.skills?.competence || 50) >= demand.minCompetence
                  );
                  const selectedEmpId = selectedConsultantForCompany[comp.id] || '';
                  const isProblematic = comp.complianceStatus === 'investigada' || comp.complianceStatus === 'cancelada_publicamente';

                  return (
                    <DemandCard key={demand.id}>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-press text-xs text-white">{comp.name}</span>
                            {isProblematic && (
                              <PixelBadge bg="#991b1b">
                                ⚠️ RISCO DE AUDITORIA
                              </PixelBadge>
                            )}
                          </div>
                          <h4 className="font-press text-xs text-amber-300 mt-1">{demand.title}</h4>
                        </div>
                        <span className="font-press text-xs text-emerald-400">
                          +{formatCurrency(demand.dailyPayment)}/dia
                        </span>
                      </div>

                      <p className="font-vt323 text-sm text-slate-300 m-0">
                        {demand.description}
                      </p>

                      {isProblematic && comp.riskPenaltyNotice && (
                        <div className="bg-rose-950/70 border border-rose-800 p-2 text-[10px] font-screen text-rose-200">
                          {comp.riskPenaltyNotice}
                        </div>
                      )}

                      <div className="bg-slate-900 p-2 font-screen text-[10px] text-slate-300 flex justify-between">
                        <span>Duração: <strong>{demand.durationDays} dias</strong></span>
                        <span>Competência Mínima: <strong className="text-amber-400">★ {demand.minCompetence}</strong></span>
                      </div>

                      <div className="space-y-2 mt-1">
                        {eligibleEmployees.length === 0 ? (
                          <div className="text-rose-400 font-screen text-[10px] flex items-center gap-1">
                            <AlertCircle size={12} />
                            Nenhum colaborador com competência ★ {demand.minCompetence} disponível no momento.
                          </div>
                        ) : (
                          <select
                            value={selectedEmpId}
                            onChange={(e) =>
                              setSelectedConsultantForCompany((prev) => ({
                                ...prev,
                                [comp.id]: e.target.value,
                              }))
                            }
                            className="w-full bg-slate-800 border border-slate-700 text-slate-200 font-screen text-xs p-2"
                          >
                            <option value="">Selecione um consultor qualificado...</option>
                            {eligibleEmployees.map((e) => (
                              <option key={e.id} value={e.id}>
                                {e.name} ({e.role}) - Comp: {e.skills?.competence || 50} ★
                              </option>
                            ))}
                          </select>
                        )}

                        <PixelButton
                          variant={selectedEmpId ? 'success' : 'secondary'}
                          disabled={!selectedEmpId}
                          onClick={() => {
                            const emp = employees.find((e) => e.id === selectedEmpId);
                            if (emp) {
                              onSignConsultingContract(comp.id, emp.id, emp.name);
                              setSelectedConsultantForCompany((prev) => ({
                                ...prev,
                                [comp.id]: '',
                              }));
                            }
                          }}
                        >
                          Assinar Contrato de Consultoria
                        </PixelButton>
                      </div>
                    </DemandCard>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* ABA 3: LICITAÇÕES PÚBLICAS & CONTRATOS ADMINISTRATIVOS */}
      {activeSubTab === 'licitacoes' && (
        <div>
          <div className="bg-slate-900 border border-slate-800 p-4 mb-6">
            <h3 className="font-press text-xs text-sky-400 mb-2 flex items-center gap-2">
              <Building size={16} />
              Portal de Licitações & Editais Públicos
            </h3>
            <p className="font-vt323 text-base text-slate-300 m-0">
              Dispute editais públicos e contratos administrativos de prestação de serviços técnicos para prefeituras e autarquias públicas.
              Contratos governamentais exigem alta reputação corporativa e equipe mínima CLT, garantindo
              pagamentos diários com estabilidade jurídica diretamente no caixa da sua empresa!
            </p>
          </div>

          {/* Contratos Ativos em Execução */}
          <div className="mb-8">
            <h4 className="font-press text-xs text-emerald-400 mb-3 flex items-center gap-2">
              <Clock size={14} />
              Contratos Administrativos em Execução ({activeTenders.length})
            </h4>

            {activeTenders.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 p-6 text-center text-slate-400 font-screen text-xs">
                Nenhum contrato público em execução no momento. Verifique os editais abertos abaixo!
              </div>
            ) : (
              activeTenders.map((tender) => (
                <ActiveTenderCard key={tender.id}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-press text-xs text-white">
                        {tender.city}
                      </span>
                      <PixelBadge bg="#059669">EM EXECUÇÃO</PixelBadge>
                    </div>
                    <div className="font-screen text-xs text-sky-200 mt-1">
                      Objeto: <strong>{tender.title}</strong>
                    </div>
                    <div className="font-screen text-[10px] text-slate-300 mt-0.5">
                      Remuneração: <strong className="text-emerald-300">+{formatCurrency(tender.dailyRevenue)}/dia</strong> •{' '}
                      Valor Total: <strong>{formatCurrency(tender.payoutTotal)}</strong> •{' '}
                      Dias restantes: <strong className="text-amber-300">{tender.daysRemaining} dias</strong>
                    </div>
                  </div>

                  <PixelButton
                    variant="danger"
                    size="sm"
                    onClick={() => onCancelPublicTender?.(tender.id)}
                  >
                    Rescindir Contrato Público
                  </PixelButton>
                </ActiveTenderCard>
              ))
            )}
          </div>

          {/* Editais Abertos */}
          <div>
            <h4 className="font-press text-xs text-sky-400 mb-3 flex items-center gap-2">
              <FileText size={14} />
              Editais Públicos Publicados ({tenders.length})
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tenders.map((tender) => {
                const meetsReputation = companyReputation >= tender.requiredReputation;
                const meetsTeam = employees.length >= tender.minTeamSize;
                const canBid = meetsReputation && meetsTeam;

                return (
                  <TenderCard key={tender.id} $canBid={canBid}>
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-press text-xs text-sky-300">{tender.city}</span>
                          <PixelBadge bg="#0284c7">EDITAL PÚBLICO</PixelBadge>
                        </div>
                        <h4 className="font-press text-xs text-white mt-1">{tender.title}</h4>
                      </div>

                      <div className="text-right">
                        <span className="font-screen text-[10px] text-slate-400 block">Faturamento Diário</span>
                        <span className="font-press text-xs text-emerald-400">+{formatCurrency(tender.dailyRevenue)}/dia</span>
                      </div>
                    </div>

                    <p className="font-vt323 text-sm text-slate-300 m-0">
                      {tender.description}
                    </p>

                    <div className="bg-slate-900 p-2 font-screen text-[10px] text-slate-300 space-y-1">
                      <div className="flex justify-between">
                        <span>Valor Total do Contrato:</span>
                        <strong className="text-emerald-400">{formatCurrency(tender.payoutTotal)}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Duração:</span>
                        <strong>{tender.durationDays} dias úteis</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Multa por Descumprimento:</span>
                        <span className="text-rose-400">{formatCurrency(tender.penaltyForFailure)}</span>
                      </div>
                    </div>

                    {/* Requisitos Mínimos */}
                    <div className="bg-slate-800/80 p-2 font-screen text-[11px] space-y-1">
                      <div className="flex justify-between items-center">
                        <span>Reputação Mínima:</span>
                        <span className={meetsReputation ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                          {companyReputation}/{tender.requiredReputation} {meetsReputation ? '✓' : '✗ (Insuficiente)'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Equipe Mínima (CLT):</span>
                        <span className={meetsTeam ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                          {employees.length}/{tender.minTeamSize} colaboradores {meetsTeam ? '✓' : '✗ (Insuficiente)'}
                        </span>
                      </div>
                    </div>

                    <PixelButton
                      variant={canBid ? 'success' : 'secondary'}
                      disabled={!canBid}
                      onClick={() => onBidPublicTender?.(tender.id)}
                    >
                      {canBid ? 'Disputar e Assinar Licitação' : 'Requisitos Não Cumpridos'}
                    </PixelButton>
                  </TenderCard>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ABA 4: MINHA CARTEIRA DE AÇÕES */}
      {activeSubTab === 'portfolio' && (
        <div>
          <div className="bg-slate-900 border border-slate-800 p-4 mb-6">
            <h3 className="font-press text-xs text-sky-400 mb-2 flex items-center gap-2">
              <PieChart size={16} />
              Extrato Consolidado da Carteira de Ações
            </h3>
            <p className="font-vt323 text-base text-slate-300 m-0">
              Acompanhe o rendimento dos seus investimentos em empresas parceiras e concorrentes do mercado.
            </p>
          </div>

          {holdings.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 p-8 text-center text-slate-400 font-screen text-xs">
              Você ainda não possui ações compradas. Visite a aba &quot;Bolsa de Valores&quot; para começar a investir!
            </div>
          ) : (
            <div className="space-y-3">
              {holdings.map((h) => {
                const comp = competitors.find((c) => c.id === h.companyId);
                if (!comp) return null;

                const curVal = h.sharesCount * comp.stockPrice;
                const profit = curVal - h.totalInvested;
                const profitPct = h.totalInvested > 0 ? (profit / h.totalInvested) * 100 : 0;
                const isPositive = profit >= 0;

                return (
                  <div
                    key={h.companyId}
                    className="bg-slate-900 border border-slate-800 p-4 flex justify-between items-center flex-wrap gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-press text-xs text-white">{comp.name}</span>
                        <span className="font-screen text-xs font-bold text-sky-400 bg-sky-950 px-1.5 py-0.5 border border-sky-800">
                          {comp.ticker}
                        </span>
                      </div>
                      <div className="font-screen text-xs text-slate-300 mt-1">
                        Posição: <strong>{h.sharesCount} ações</strong> • Preço Médio: <strong>{formatCurrency(h.averagePrice)}</strong> • Cotação Atual: <strong>{formatCurrency(comp.stockPrice)}</strong>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-screen text-[10px] text-slate-400 block">Valor de Mercado</span>
                      <span className="font-press text-xs text-white block">{formatCurrency(curVal)}</span>
                      <span className={`font-screen text-xs font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isPositive ? '+' : ''}{formatCurrency(profit)} ({isPositive ? '+' : ''}{profitPct.toFixed(1)}%)
                      </span>
                    </div>

                    <PixelButton
                      variant="danger"
                      size="sm"
                      onClick={() => onSellStock(comp.id, h.sharesCount, comp.stockPrice)}
                    >
                      Vender Posição Total
                    </PixelButton>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ABA 5: M&A, CONTROLE ACIONÁRIO & TAKEOVER HOSTIL */}
      {activeSubTab === 'takeover' && (
        <div className="space-y-4">
          {/* Header da Holding */}
          <div className="bg-slate-900 border border-slate-700 p-4 flex flex-wrap justify-between items-center gap-4">
            <div>
              <h2 className="font-pixel text-xs text-amber-400 flex items-center gap-2">
                <Crown size={16} className="text-amber-400" />
                Painel de Governança, Fusões & Aquisições (M&A)
              </h2>
              <p className="font-screen text-xs text-slate-300 mt-1 max-w-3xl">
                Adquira fatias acionárias no pregão da bolsa de valores. Ao atingir <strong>50.1%+ das ações</strong>, você realiza o <strong>Hostile Takeover</strong>: assuma o controle como subsidiária da sua holding corporativa (recebendo lucros diários permanentes), realize uma fusão absorvendo a carteira de clientes (+30% vendas), ou liquide os ativos da concorrente por uma fortuna imediata!
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 font-screen text-xs flex items-center gap-2">
                <Crown size={14} className="text-amber-400" />
                <span className="text-slate-400">Subsidiárias Ativas:</span>
                <strong className="text-amber-300">{controlledSubsidiaries.length}</strong>
              </div>

              <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 font-screen text-xs flex items-center gap-2">
                <TrendingUp size={14} className="text-emerald-400" />
                <span className="text-slate-400">Lucro Diário de Holding:</span>
                <strong className="text-emerald-400">+{formatCurrency(dailySubsidiaryProfits)}/dia</strong>
              </div>

              <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 font-screen text-xs flex items-center gap-2">
                <span className="text-slate-400">Total Faturado M&A:</span>
                <strong className="text-emerald-400">{formatCurrency(totalTakeoverProfitsEarned || 0)}</strong>
              </div>
            </div>
          </div>

          {/* Dossiês de Espionagem Ativos */}
          {espionageReports && espionageReports.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-pixel text-[11px] text-indigo-300 flex items-center gap-2">
                <Eye size={14} className="text-indigo-400" />
                Dossiês Confidenciais de Espionagem Corporativa (Insider Trading)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {espionageReports.map((rep) => (
                  <EspionageCard key={rep.id}>
                    <div className="flex items-center justify-between border-b border-indigo-700/60 pb-1">
                      <span className="font-pixel text-[10px] text-amber-300 flex items-center gap-1">
                        🕵️‍♂️ {rep.companyName} ({rep.ticker})
                      </span>
                      <PixelBadge bg={rep.reportType === 'insider_scandal' ? '#dc2626' : '#16a34a'}>
                        {rep.reportType === 'insider_scandal' ? '🚨 VAZAMENTO / CRIME FISCAL' : '📈 MEGAPROJETO / LUCRO'}
                      </PixelBadge>
                    </div>
                    <p className="font-screen text-xs text-white font-bold">{rep.headlinePreview}</p>
                    <div className="bg-black/50 p-2 border border-indigo-800/60 font-screen text-xs space-y-1">
                      <div className="text-amber-300">
                        <strong>Previsão:</strong> {rep.priceForecast}
                      </div>
                      <div className="text-sky-300">
                        <strong>Ação Estratégica:</strong> {rep.actionAdvice}
                      </div>
                    </div>
                  </EspionageCard>
                ))}
              </div>
            </div>
          )}

          {/* Lista de Alvos Corporativos de M&A */}
          <div className="space-y-4">
            <h3 className="font-pixel text-xs text-sky-300 flex items-center gap-2">
              <Building size={14} />
              Controle Acionário & Alvos de Aquisição na Bolsa
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {competitors.map((comp) => {
                const holding = portfolio[comp.id];
                const sharesOwned = holding?.sharesCount || 0;
                const percentage = calculateOwnershipPercentage(sharesOwned, comp.totalShares);
                const tier = getOwnershipTier(percentage);
                const isControlled = percentage >= 50.1 || comp.takeoverStatus === 'subsidiary';
                const isMerged = comp.takeoverStatus === 'merged';
                const isLiquidated = comp.takeoverStatus === 'liquidated';
                const sharesNeededForControl = Math.max(0, Math.ceil(comp.totalShares * 0.501) - sharesOwned);

                const leaders = employees.filter((e) =>
                  ['coordenador', 'supervisor', 'gerente', 'diretor', 'vp'].includes(e.role)
                );

                return (
                  <TakeoverCard
                    key={comp.id}
                    $isControlled={isControlled}
                    $isMerged={isMerged}
                    $isLiquidated={isLiquidated}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 pb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-pixel text-xs text-white">{comp.name}</span>
                          <span className="font-mono text-xs font-bold text-sky-400 bg-sky-950 px-1.5 py-0.5 border border-sky-800">
                            {comp.ticker}
                          </span>
                          <span className="font-screen text-[10px] text-slate-400">({comp.sector})</span>
                        </div>
                        <span className="font-screen text-[11px] text-slate-400">
                          Valuation: {formatCurrency(comp.valuation)} • Cotação: {formatCurrency(comp.stockPrice)}
                        </span>
                      </div>

                      <PixelBadge
                        bg={
                          isLiquidated
                            ? '#7f1d1d'
                            : isMerged
                            ? '#4338ca'
                            : isControlled || tier === 'controlling'
                            ? '#15803d'
                            : tier === 'influential'
                            ? '#c2410c'
                            : tier === 'relevant'
                            ? '#b45309'
                            : '#334155'
                        }
                      >
                        {isLiquidated
                          ? '💀 LIQUIDADA (ATIVOS RESGATADOS)'
                          : isMerged
                          ? '⚡ FUSÃO REALIZADA (ABSORVIDA)'
                          : isControlled || tier === 'controlling'
                          ? '👑 SUBSIDIÁRIA CONTROLADA'
                          : tier === 'influential'
                          ? '🟠 VETO & INFLUÊNCIA (25%+)'
                          : tier === 'relevant'
                          ? '🟡 CONSELHO DE ADM (10%+)'
                          : '🟢 INVESTIDOR MINORITÁRIO'}
                      </PixelBadge>
                    </div>

                    {/* Barra de Progresso de Controle Acionário */}
                    <div>
                      <div className="flex justify-between items-center text-xs font-screen mb-1">
                        <span className="text-slate-300">
                          Participação Acionária: <strong className={isControlled ? 'text-emerald-400' : 'text-sky-300'}>{percentage}%</strong>
                        </span>
                        <span className="text-slate-400 font-mono text-[11px]">
                          {sharesOwned.toLocaleString()} / {comp.totalShares.toLocaleString()} ações
                        </span>
                      </div>
                      <ControlBar>
                        <ControlProgress $percentage={percentage} $isControlled={isControlled} />
                      </ControlBar>
                    </div>

                    {/* Status e Benefícios Atuais */}
                    {isControlled ? (
                      <div className="bg-emerald-950/80 border border-emerald-600 p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <Crown size={16} className="text-amber-400" />
                          <span className="font-pixel text-[11px] text-emerald-200">
                            👑 CONTROLE ACIONÁRIO MAJORITÁRIO DA EMPRESA
                          </span>
                        </div>

                        {comp.takeoverStatus === 'subsidiary' ? (
                          <div className="space-y-1.5 font-screen text-xs text-slate-200">
                            <p className="text-emerald-300">
                              ✓ Operando como <strong>Subsidiária da sua Holding</strong>. Repassa lucros diários automaticamente às 18:00.
                            </p>
                            <p className="font-mono text-emerald-400 font-bold">
                              Lucro Diário Repassado: +{formatCurrency(comp.subsidiaryProfitDaily)}/dia
                            </p>
                            {comp.appointedLeaderId && (
                              <p className="text-amber-300 text-[11px]">
                                👔 Diretor Executivo Nomeado: {employees.find((e) => e.id === comp.appointedLeaderId)?.name || 'Líder Designado'}
                              </p>
                            )}
                          </div>
                        ) : isMerged ? (
                          <p className="font-screen text-xs text-indigo-200">
                            ⚡ Empresa absorvida integralmente! A carteira de clientes foi incorporada à sua operação (+30% permanente de demanda de vendas).
                          </p>
                        ) : isLiquidated ? (
                          <p className="font-screen text-xs text-rose-300">
                            💀 Ativos corporativos canibalizados e vendidos no mercado por 80% do valuation. A marca foi extinta da bolsa.
                          </p>
                        ) : (
                          <div className="space-y-2 pt-1">
                            <p className="font-screen text-xs text-amber-200">
                              Você atingiu mais de 50.1% das ações! Delibere agora sobre o destino da concorrente:
                            </p>

                            {/* Seletor de Líder para Diretor */}
                            {leaders.length > 0 && (
                              <div className="flex items-center gap-2 bg-slate-950 p-2 border border-emerald-800">
                                <span className="font-screen text-xs text-slate-400">Nomear Diretor:</span>
                                <select
                                  value={appointedLeaders[comp.id] || ''}
                                  onChange={(e) => setAppointedLeaders({ ...appointedLeaders, [comp.id]: e.target.value })}
                                  className="bg-slate-900 border border-slate-700 text-xs text-white p-1"
                                >
                                  <option value="">Sem Diretor Dedicado</option>
                                  {leaders.map((l) => (
                                    <option key={l.id} value={l.id}>
                                      {l.name} ({l.role})
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                              <PixelButton
                                variant="primary"
                                size="sm"
                                onClick={() => onTakeoverAsSubsidiary?.(comp.id, appointedLeaders[comp.id])}
                              >
                                🏢 Manter como Subsidiária (+{formatCurrency(comp.subsidiaryProfitDaily)}/dia)
                              </PixelButton>

                              <PixelButton
                                variant="warning"
                                size="sm"
                                onClick={() => onMergeCompetitor?.(comp.id)}
                              >
                                ⚡ Fusão & Absorção (+30% Vendas)
                              </PixelButton>

                              <PixelButton
                                variant="danger"
                                size="sm"
                                onClick={() => onLiquidateCompetitor?.(comp.id)}
                              >
                                💀 Liquidar Ativos ({formatCurrency(comp.valuation * 0.8)})
                              </PixelButton>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {percentage >= 25 && (
                          <div className="bg-amber-950/60 border border-amber-800 p-2 font-screen text-xs text-amber-200 flex items-center justify-between">
                            <span>🟠 <strong>Poder de Veto:</strong> Influência relevante no conselho. Bônus de +10% em dividendos.</span>
                          </div>
                        )}

                        {percentage >= 10 && percentage < 25 && (
                          <div className="bg-sky-950/60 border border-sky-800 p-2 font-screen text-xs text-sky-200">
                            🟡 <strong>Assento no Conselho de Administração:</strong> Acesso a reuniões trimestrais e relatórios internos.
                          </div>
                        )}

                        <div className="bg-slate-950 p-2.5 border border-slate-800 flex flex-wrap justify-between items-center gap-2">
                          <span className="font-screen text-xs text-slate-300">
                            Faltam <strong>{sharesNeededForControl.toLocaleString()} ações</strong> para o Takeover Majoritário (50.1%).
                          </span>

                          <div className="flex items-center gap-2">
                            {percentage >= 10 && onBuyEspionageReport && (
                              <PixelButton
                                variant="secondary"
                                size="sm"
                                onClick={() => onBuyEspionageReport(comp.id)}
                              >
                                🕵️‍♂️ Espionar (B$ {Math.round(comp.stockPrice * (comp.complianceStatus !== 'idonea' ? 45 : 40))})
                              </PixelButton>
                            )}

                            <PixelButton
                              variant="gold"
                              size="sm"
                              onClick={() => onBuyStock(comp.id, 1000, comp.stockPrice)}
                            >
                              Comprar Lote (+1.000 ações)
                            </PixelButton>
                          </div>
                        </div>
                      </div>
                    )}
                  </TakeoverCard>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </MarketContainer>
  );
};
