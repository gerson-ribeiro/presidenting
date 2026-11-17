import React, { useState } from 'react';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import {
  RecapContainer,
  StatGrid,
  StatCard,
  RecapEventBox,
  ContaminationAlertBox,
  EmployeeRecordCard,
  InquiryCard,
} from './style';
import type { DayRecapData, CommercialInquiry } from '@/Shared/Types';
import { formatCurrency } from '@/Shared/Utils/formatters';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  AlertTriangle,
  Smile,
  CalendarCheck,
  Users,
  Briefcase,
  CheckCircle,
  XCircle,
  Building,
  ShieldAlert,
  Map,
} from 'lucide-react';
import { BRANCH_FOCUS_METADATA } from '@/Shared/Constants/branchCatalog';

export interface DayRecapModalProps {
  isOpen: boolean;
  recapData: DayRecapData | null;
  contamination?: {
    companyName: string;
    reason: string;
    reputationLost: number;
  } | null;
  onAdvanceDay: () => void;
  onAcceptInquiry?: (inquiry: CommercialInquiry) => void;
  onRejectInquiry?: (inquiryId: string) => void;
}

export const DayRecapModal: React.FC<DayRecapModalProps> = ({
  isOpen,
  recapData,
  contamination,
  onAdvanceDay,
  onAcceptInquiry,
  onRejectInquiry,
}) => {
  const [tab, setTab] = useState<'balanco' | 'equipe' | 'sondagens' | 'filiais'>('balanco');

  if (!isOpen || !recapData) return null;

  const isProfit = recapData.netProfit >= 0;
  const inquiries = recapData.commercialInquiries || [];
  const employees = recapData.employeeRecords || [];
  const branchRecords = recapData.branchRecords || [];
  const branchesNetProfit = branchRecords.reduce((acc, b) => acc + b.netProfit, 0);

  return (
    <PixelModal
      isOpen={isOpen}
      title={`FECHAMENTO DO EXPEDIENTE - DIA ${recapData.day}`}
      borderColor={isProfit ? '#16a34a' : '#dc2626'}
      maxWidth="720px"
    >
      <RecapContainer>
        {/* Banner de Risco Corporativo / Auditoria Externa */}
        {contamination && (
          <ContaminationAlertBox>
            <ShieldAlert size={24} className="text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-pixel text-xs text-rose-300 uppercase">
                🚨 Risco Corporativo & Auditoria Detectados!
              </h4>
              <p className="font-screen text-xs text-rose-200 mt-1">
                A parceira comercial <strong>{contamination.companyName}</strong> entrou em processo de auditoria externa.
                {contamination.reason}
              </p>
              <span className="font-pixel text-[10px] text-rose-400 block mt-1">
                Impacto: -{contamination.reputationLost} Reputação corporativa & perda de moral da equipe.
              </span>
            </div>
          </ContaminationAlertBox>
        )}

        {/* Abas de Navegação */}
        <div className="flex gap-2 border-b-2 border-slate-700 pb-2 overflow-x-auto">
          <button
            onClick={() => setTab('balanco')}
            className={`font-pixel text-xs px-3 py-1.5 border-2 transition-colors flex items-center gap-1.5 ${
              tab === 'balanco'
                ? 'bg-sky-700 text-white border-sky-400'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <CalendarCheck size={14} /> Balanço Geral
          </button>
          <button
            onClick={() => setTab('equipe')}
            className={`font-pixel text-xs px-3 py-1.5 border-2 transition-colors flex items-center gap-1.5 ${
              tab === 'equipe'
                ? 'bg-sky-700 text-white border-sky-400'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Users size={14} /> Atribuição por Colaborador ({employees.length})
          </button>
          <button
            onClick={() => setTab('sondagens')}
            className={`font-pixel text-xs px-3 py-1.5 border-2 transition-colors flex items-center gap-1.5 ${
              tab === 'sondagens'
                ? 'bg-sky-700 text-white border-sky-400'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Briefcase size={14} /> Sondagens Comerciais ({inquiries.length})
          </button>
          {branchRecords.length > 0 && (
            <button
              onClick={() => setTab('filiais')}
              className={`font-pixel text-xs px-3 py-1.5 border-2 transition-colors flex items-center gap-1.5 ${
                tab === 'filiais'
                  ? 'bg-sky-700 text-white border-sky-400'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Map size={14} /> Filiais ({branchRecords.length})
            </button>
          )}
        </div>

        {/* CONTEÚDO DA ABA 1: BALANÇO GERAL */}
        {tab === 'balanco' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between border-b-2 border-slate-700 pb-2">
              <div>
                <h3 className="font-pixel text-sm text-white flex items-center gap-2">
                  <CalendarCheck size={18} className="text-sky-400" />
                  BALANÇO FINANCEIRO DIÁRIO
                </h3>
                <p className="font-screen text-xs text-slate-400 mt-0.5">
                  Resumo das receitas, despesas operacionais e moral corporativo.
                </p>
              </div>
              <div
                className={`px-3 py-1.5 font-pixel text-xs border-2 ${
                  isProfit
                    ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                    : 'bg-rose-950 border-rose-500 text-rose-300'
                }`}
              >
                {isProfit ? 'LUCRO DIÁRIO' : 'PREJUÍZO DIÁRIO'}
              </div>
            </div>

            <StatGrid>
              <StatCard $highlight="green">
                <span className="font-pixel text-[10px] text-emerald-400 flex items-center gap-1">
                  <TrendingUp size={12} /> RECEITA BRUTA
                </span>
                <span className="font-pixel text-xs text-white">
                  +{formatCurrency(recapData.grossRevenue)}
                </span>
              </StatCard>

              <StatCard $highlight="red">
                <span className="font-pixel text-[10px] text-rose-400 flex items-center gap-1">
                  <TrendingDown size={12} /> CUSTOS DO DIA
                </span>
                <span className="font-pixel text-xs text-white">
                  -{formatCurrency(recapData.operatingExpenses)}
                </span>
              </StatCard>

              <StatCard $highlight={isProfit ? 'green' : 'red'}>
                <span className="font-pixel text-[10px] text-slate-400 flex items-center gap-1">
                  <DollarSign size={12} /> RESULTADO LÍQUIDO
                </span>
                <span className={`font-pixel text-xs ${isProfit ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {isProfit ? '+' : ''}{formatCurrency(recapData.netProfit)}
                </span>
              </StatCard>

              <StatCard $highlight="blue">
                <span className="font-pixel text-[10px] text-sky-400 flex items-center gap-1">
                  <Package size={12} /> UNIDADES VENDIDAS
                </span>
                <span className="font-pixel text-xs text-white">
                  {recapData.unitsSold} un.
                </span>
              </StatCard>

              <StatCard $highlight="amber">
                <span className="font-pixel text-[10px] text-amber-400 flex items-center gap-1">
                  <Smile size={12} /> MORAL MÉDIO
                </span>
                <span className="font-pixel text-xs text-white">
                  {recapData.moraleAverage}%
                </span>
              </StatCard>

              <StatCard $highlight={recapData.incidentsCount > 0 ? 'red' : undefined}>
                <span className="font-pixel text-[10px] text-slate-400 flex items-center gap-1">
                  <AlertTriangle size={12} /> OCORRÊNCIAS
                </span>
                <span className="font-pixel text-xs text-white">
                  {recapData.incidentsCount} evento(s)
                </span>
              </StatCard>
            </StatGrid>

            {branchRecords.length > 0 && (
              <RecapEventBox>
                <span className="text-xl">🗺️</span>
                <div>
                  <h5 className="font-pixel text-[10px] text-sky-400 uppercase">
                    Resultado das Filiais ({branchRecords.length} unidades):
                  </h5>
                  <p className="font-screen text-xs text-slate-300 mt-0.5">
                    Resultado líquido consolidado:{' '}
                    <span className={branchesNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {branchesNetProfit >= 0 ? '+' : ''}
                      {formatCurrency(branchesNetProfit)}
                    </span>
                  </p>
                </div>
              </RecapEventBox>
            )}

            {recapData.notableEvent && (
              <RecapEventBox>
                <span className="text-xl">📢</span>
                <div>
                  <h5 className="font-pixel text-[10px] text-amber-400 uppercase">Acontecimento Notável:</h5>
                  <p className="font-screen text-xs text-slate-300 mt-0.5">{recapData.notableEvent}</p>
                </div>
              </RecapEventBox>
            )}
          </div>
        )}

        {/* CONTEÚDO DA ABA 2: ATRIBUIÇÃO POR COLABORADOR */}
        {tab === 'equipe' && (
          <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1">
            <div className="text-slate-400 font-screen text-xs mb-1">
              Desempenho individual registrado no expediente de hoje (unidades produzidas, vendas fechadas para clientes corporativos e ociosidade):
            </div>

            {employees.length === 0 ? (
              <div className="p-4 bg-slate-900 border border-slate-800 text-center font-screen text-xs text-slate-400">
                Nenhum colaborador registrado no quadro da empresa.
              </div>
            ) : (
              employees.map((emp) => {
                const isIdle = emp.activitySummary.startsWith('Ocioso(a)');
                const isConsultant = emp.consultingRevenue > 0;
                const isTopSeller = emp.salesRevenue > 0;
                const isTopProducer = emp.unitsProduced > 0;

                return (
                  <EmployeeRecordCard key={emp.employeeId} $isIdle={isIdle}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-pixel text-xs text-white">
                          {emp.employeeName}
                        </span>
                        <span className="font-screen text-[10px] text-slate-400">
                          ({emp.role} • {emp.department})
                        </span>
                        {emp.dailySalary !== undefined && emp.dailySalary > 0 && (
                          <span className="font-mono text-[10px] text-emerald-400 font-bold ml-1">
                            • Diária CLT: {formatCurrency(emp.dailySalary)}
                          </span>
                        )}
                      </div>

                      {isConsultant && (
                        <PixelBadge bg="#0284c7">
                          💼 CONSULTOR EXTERNO (+{formatCurrency(emp.consultingRevenue)}/dia)
                        </PixelBadge>
                      )}
                      {isTopSeller && (
                        <PixelBadge bg="#059669">
                          ⭐ VENDEDOR ATIVO (+{formatCurrency(emp.salesRevenue)})
                        </PixelBadge>
                      )}
                      {isTopProducer && (
                        <PixelBadge bg="#d97706">
                          📦 PRODUÇÃO (+{emp.unitsProduced} un.)
                        </PixelBadge>
                      )}
                      {isIdle && (
                        <PixelBadge bg="#b91c1c">
                          ⚠️ OCIOSO(A) HOJE
                        </PixelBadge>
                      )}
                    </div>

                    <p className="font-vt323 text-sm text-slate-300 m-0">
                      {emp.activitySummary}
                    </p>

                    {emp.salesClients && emp.salesClients.length > 0 && (
                      <div className="bg-slate-900/90 border border-slate-800 p-2 font-screen text-[10px] space-y-1">
                        <span className="text-sky-300 font-bold block">
                          Clientes Corporativos Atendidos:
                        </span>
                        {emp.salesClients.map((sc, i) => (
                          <div key={i} className="flex justify-between text-slate-300">
                            <span>🏢 {sc.clientName} ({sc.units}x {sc.productName})</span>
                            <span className="text-emerald-400 font-bold">+{formatCurrency(sc.revenue)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </EmployeeRecordCard>
                );
              })
            )}
          </div>
        )}

        {/* CONTEÚDO DA ABA 3: SONDAGENS COMERCIAIS & PROPOSTAS */}
        {tab === 'sondagens' && (
          <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1">
            <div className="text-slate-400 font-screen text-xs mb-1">
              Propostas corporativas e compras institucionais recebidas para análise executiva da Presidência:
            </div>

            {inquiries.length === 0 ? (
              <div className="p-4 bg-slate-900 border border-slate-800 text-center font-screen text-xs text-slate-400">
                Nenhuma sondagem comercial pendente no momento.
              </div>
            ) : (
              inquiries.map((inq) => {
                const isInvestigated = inq.isInvestigated;
                const isPending = inq.status === 'pending';
                const isAccepted = inq.status === 'accepted';
                const isRejected = inq.status === 'rejected';

                return (
                  <InquiryCard key={inq.id} $isInvestigated={isInvestigated}>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Building size={14} className={isInvestigated ? 'text-rose-400' : 'text-sky-400'} />
                          <span className="font-pixel text-xs text-white">{inq.clientName}</span>
                          {isInvestigated && (
                            <PixelBadge bg="#7f1d1d">
                              ⚠️ SOB AUDITORIA
                            </PixelBadge>
                          )}
                        </div>

                        <span className="font-screen text-xs text-slate-300 mt-1 block">
                          Demanda: <strong>{inq.productOrService}</strong> ({inq.quantityRequested} un.)
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="font-screen text-[10px] text-slate-400 block">Valor da Proposta</span>
                        <span className="font-pixel text-xs text-emerald-400">{formatCurrency(inq.totalValue)}</span>
                      </div>
                    </div>

                    {isInvestigated && inq.investigationReason && (
                      <div className="bg-rose-950/70 border border-rose-800 p-2 font-screen text-[11px] text-rose-200">
                        <strong>⚠️ Alerta de Risco Contratual:</strong> {inq.investigationReason}
                        <br />
                        <span className="text-rose-300 text-[10px]">
                          Fechar contrato com esta empresa oferece alto retorno, mas traz risco real de contaminação reputacional e queda de moral da equipe!
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                      <span className="font-screen text-[10px] text-slate-400">
                        Preço Unitário: {formatCurrency(inq.offeredPricePerUnit)}
                      </span>

                      {isPending && (
                        <div className="flex gap-2">
                          <PixelButton
                            variant="danger"
                            size="sm"
                            onClick={() => onRejectInquiry?.(inq.id)}
                          >
                            <XCircle size={12} className="inline mr-1" />
                            Recusar
                          </PixelButton>
                          <PixelButton
                            variant="success"
                            size="sm"
                            onClick={() => onAcceptInquiry?.(inq)}
                          >
                            <CheckCircle size={12} className="inline mr-1" />
                            Assinar / Aceitar ({formatCurrency(inq.totalValue)})
                          </PixelButton>
                        </div>
                      )}

                      {isAccepted && (
                        <span className="font-pixel text-[10px] text-emerald-400 flex items-center gap-1">
                          <CheckCircle size={12} /> CONTRATO ASSINADO
                        </span>
                      )}

                      {isRejected && (
                        <span className="font-pixel text-[10px] text-rose-400 flex items-center gap-1">
                          <XCircle size={12} /> PROPOSTA RECUSADA
                        </span>
                      )}
                    </div>
                  </InquiryCard>
                );
              })
            )}
          </div>
        )}

        {/* CONTEÚDO DA ABA 4: FILIAIS REGIONAIS */}
        {tab === 'filiais' && (
          <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1">
            {branchRecords.map((br) => (
              <EmployeeRecordCard key={br.branchId}>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-pixel text-xs text-sky-300">
                        {BRANCH_FOCUS_METADATA[br.focus].icon} {br.branchName}
                      </span>
                      <PixelBadge variant={br.status === 'crisis' ? 'danger' : 'success'}>
                        {br.status === 'crisis' ? 'CRISE' : 'ATIVA'}
                      </PixelBadge>
                    </div>
                    <div className="font-screen text-xs text-slate-400 mt-0.5">
                      {br.city}/{br.state} • Foco: {BRANCH_FOCUS_METADATA[br.focus].shortLabel} •{' '}
                      {br.managerName ? `Gerente: ${br.managerName}` : 'Sem Gerente Local'} •{' '}
                      Eficiência: {br.efficiencyPct}%
                    </div>
                  </div>
                  <div className="text-right font-pixel text-xs">
                    <span className={br.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {br.netProfit >= 0 ? '+' : ''}
                      {formatCurrency(br.netProfit)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 font-screen text-xs text-slate-300 mt-1.5">
                  <span>Receita: +{formatCurrency(br.revenue)}</span>
                  <span>Fixo: -{formatCurrency(br.fixedCost)}</span>
                  {br.incidentCost > 0 && (
                    <span className="text-rose-400">
                      Incidente: -{formatCurrency(br.incidentCost)} ({br.incidentSummary})
                    </span>
                  )}
                </div>
              </EmployeeRecordCard>
            ))}
          </div>
        )}

        {/* Botão de Avanço de Dia */}
        <div className="flex justify-end pt-2 border-t-2 border-slate-700">
          <PixelButton
            variant="success"
            size="md"
            onClick={onAdvanceDay}
            className="w-full sm:w-auto"
          >
            ☀️ Avançar para o Próximo Dia
          </PixelButton>
        </div>
      </RecapContainer>
    </PixelModal>
  );
};
