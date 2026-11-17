import React from 'react';
import {
  LedgerContainer,
  SummaryGrid,
  SummaryBox,
  TransactionTable,
} from './style';
import type { FinancialRecord, BankLoan, Employee, ITSupportServiceType } from '@/Shared/Types';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelCard } from '@/UI/Components/atom/PixelCard';
import { PixelTooltip } from '@/UI/Components/atom/PixelTooltip';
import { IT_SERVICE_CATALOG } from '@/Shared/Constants/itServiceCatalog';
import { Landmark, Shield, Crown, AlertTriangle, Check } from 'lucide-react';

export interface FinancialLedgerProps {
  cash: number;
  bankLoan: BankLoan;
  monthlyRent: number;
  history: FinancialRecord[];
  monthRevenue: number;
  monthExpenses: number;
  delegatedTreasuryManager?: Employee | null;
  itSupportService?: ITSupportServiceType;
  itSupportOptionId?: string;
  taxRate?: number;
  branchesDailyFixedCost?: number;
  onPayOffLoanChunk: () => void;
  onSetITSupportService?: (service: ITSupportServiceType) => void;
  onSelectITOption?: (optionId: string) => void;
}

export const FinancialLedger: React.FC<FinancialLedgerProps> = ({
  cash,
  bankLoan,
  monthlyRent,
  history,
  monthRevenue,
  monthExpenses,
  delegatedTreasuryManager,
  itSupportService = 'none',
  itSupportOptionId = 'it-bytefix',
  taxRate = 0.06,
  branchesDailyFixedCost = 0,
  onPayOffLoanChunk,
  onSetITSupportService,
  onSelectITOption,
}) => {
  const netMonthly = monthRevenue - monthExpenses;
  const activeITOption = IT_SERVICE_CATALOG.find((o) => o.id === itSupportOptionId) || IT_SERVICE_CATALOG[0];

  return (
    <LedgerContainer>
      <SummaryGrid>
        <SummaryBox>
          <div className="flex items-center justify-between">
            <span className="font-screen text-xs text-slate-400">Saldo Atual Líquido</span>
            <PixelTooltip
              title="Capital de Giro Líquido"
              content="Recurso monetário disponível em conta corrente corporativa. Se o saldo for negativo, o RH bloqueia novas contratações CLT e juros de cheque especial podem incidir."
            />
          </div>
          <span className={`font-pixel text-base ${cash >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
            {formatCurrency(cash)}
          </span>
          <span className="font-retro text-xs text-slate-500">Capital de giro disponível</span>
        </SummaryBox>

        <SummaryBox>
          <div className="flex items-center justify-between">
            <span className="font-screen text-xs text-slate-400">Empréstimo Bancário Inicial</span>
            <PixelTooltip
              title="Empréstimo Bancário"
              content="Financiamento inaugural da empresa parcelado em 36 meses. Vence no dia 01 de cada mês com juros calculados pelo saldo devedor."
            />
          </div>
          <span className="font-pixel text-base text-amber-400">
            {formatCurrency(bankLoan.totalDebtRemaining)}
          </span>
          <span className="font-retro text-xs text-slate-400">
            {bankLoan.remainingInstallments} parcelas restantes de {formatCurrency(bankLoan.monthlyInstallment)}
          </span>
        </SummaryBox>

        <SummaryBox>
          <div className="flex items-center justify-between">
            <span className="font-screen text-xs text-slate-400">Aluguel do Imóvel</span>
            <PixelTooltip
              title="Aluguel & Custos Prediais"
              content="Custo de locação comercial da sede corporativa. Debitado automaticamente no caixa da empresa no primeiro dia útil de cada mês."
            />
          </div>
          <span className="font-pixel text-base text-sky-400">{formatCurrency(monthlyRent)}/mês</span>
          <span className="font-retro text-xs text-slate-500">Debitado todo dia 01</span>
          {branchesDailyFixedCost > 0 && (
            <span className="font-retro text-xs text-amber-300 mt-0.5">
              Filiais: {formatCurrency(branchesDailyFixedCost)}/dia
            </span>
          )}
        </SummaryBox>

        <SummaryBox>
          <div className="flex items-center justify-between">
            <span className="font-screen text-xs text-slate-400">Resultado do Mês</span>
            <PixelTooltip
              title="Resultado Líquido Operacional"
              content="Lucro ou prejuízo líquido acumulado no mês corrente (Receitas brutas deduzidas de impostos, salários, insumos e aluguel)."
            />
          </div>
          <span className={`font-pixel text-base ${netMonthly >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {formatCurrency(netMonthly)}
          </span>
          <span className="font-retro text-xs text-slate-500">
            Impostos: {(taxRate * 100).toFixed(0)}% s/ faturamento
          </span>
        </SummaryBox>
      </SummaryGrid>

      {/* Banner de Delegação de Tesouraria */}
      {delegatedTreasuryManager ? (
        <div className="bg-emerald-950/70 border border-emerald-700 p-3 font-screen text-xs text-emerald-200 flex items-center gap-2">
          <Crown size={16} className="text-amber-400" />
          <span>
            <strong>Tesoureiro Delegado Ativo:</strong> {delegatedTreasuryManager.name} está cuidando das contas e amortizará parcelas bancárias automaticamente se houver caixa excedente!
          </span>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 p-3 font-screen text-xs text-slate-300 flex items-center gap-2">
          <AlertTriangle size={16} className="text-amber-400" />
          <span>
            <strong>Sem Tesoureiro Delegado:</strong> Você precisa gerenciar as amortizações e pagamentos manualmente abaixo.
          </span>
        </div>
      )}

      {/* Ação de Amortização Extra de Empréstimo */}
      {bankLoan.remainingInstallments > 0 && (
        <div className="bg-slate-900 border border-amber-900/50 p-4 flex justify-between items-center flex-wrap gap-3">
          <div>
            <h4 className="font-pixel text-xs text-amber-300 flex items-center gap-2">
              <Landmark size={16} />
              Amortização Antecipada de Dívida Bancária
              <PixelTooltip
                title="Amortização Antecipada"
                content="Quitar 2 parcelas de uma vez reduz o saldo devedor e os juros futuros cobrados pelo banco no primeiro dia do mês."
              />
            </h4>
            <p className="font-screen text-xs text-slate-400">
              Pague parcelas antecipadas para reduzir o saldo devedor e os juros futuros do banco.
            </p>
          </div>
          <PixelButton
            variant="warning"
            disabled={cash < bankLoan.monthlyInstallment * 2}
            onClick={onPayOffLoanChunk}
          >
            Quitar 2 Parcelas ({formatCurrency(bankLoan.monthlyInstallment * 2)})
          </PixelButton>
        </div>
      )}

      {/* Catálogo Expandido de Empresas Terceirizadas de TI */}
      <div className="bg-slate-900 border-2 border-sky-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800 pb-3">
          <div>
            <h4 className="font-pixel text-xs text-sky-300 flex items-center gap-2">
              <Shield size={16} />
              CONTRATAÇÃO DE SUPORTE DE TI TERCEIRIZADO:
              <PixelTooltip
                title="TI Terceirizada vs CLT"
                content="Empresas terceirizadas de TI cobram uma mensalidade fixa para prevenir defeitos, consertar computadores danificados e emitir laudos técnicos para queixas de lentidão da equipe sem ocupar uma mesa no escritório."
              />
            </h4>
            <p className="font-screen text-xs text-slate-400 mt-1">
              Contrate uma empresa especializada para reparar máquinas quebradas e evitar prejuízos por paradas operacionais.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <PixelBadge bg={itSupportService === 'outsourced' ? '#059669' : '#475569'}>
              {itSupportService === 'outsourced' ? `ATIVO: ${activeITOption.name}` : 'TI TERCEIRIZADA INATIVA'}
            </PixelBadge>
            {itSupportService === 'outsourced' && onSetITSupportService && (
              <PixelButton
                variant="danger"
                size="sm"
                onClick={() => onSetITSupportService('none')}
              >
                Cancelar Contrato
              </PixelButton>
            )}
          </div>
        </div>

        {/* Grid com as 4 opções de Terceirizadas de TI */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {IT_SERVICE_CATALOG.map((option) => {
            const isSelected = itSupportService === 'outsourced' && itSupportOptionId === option.id;
            return (
              <div
                key={option.id}
                className={`p-3 border-2 flex flex-col justify-between transition ${
                  isSelected
                    ? 'bg-sky-950/80 border-sky-400 ring-1 ring-sky-400'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-1 mb-1.5">
                    <h5 className="font-screen font-bold text-xs text-white leading-snug">{option.name}</h5>
                    {isSelected && <Check size={14} className="text-sky-400 shrink-0" />}
                  </div>

                  <span className="font-screen text-[10px] text-slate-400 block mb-2">
                    {option.providerName}
                  </span>

                  <div className="flex flex-wrap gap-1 mb-2">
                    <PixelBadge bg="#1e293b">{option.badge}</PixelBadge>
                    <PixelBadge bg="#0369a1">SLA {option.sla}</PixelBadge>
                  </div>

                  <p className="font-screen text-[10px] text-slate-300 mb-2 min-h-[36px] leading-relaxed">
                    {option.description}
                  </p>

                  <div className="bg-slate-900/90 p-2 border border-slate-800 font-mono text-[10px] space-y-1 text-slate-300 mb-3">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Prevenção Panes:</span>
                      <span className="text-emerald-400 font-bold">-{option.incidentReductionPct}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Mensalidade:</span>
                      <span className="text-amber-300 font-bold">{formatCurrency(option.monthlyCost)}/mês</span>
                    </div>
                  </div>
                </div>

                <div>
                  {isSelected ? (
                    <div className="text-center font-pixel text-[9px] text-emerald-400 bg-emerald-950/80 p-2 border border-emerald-700">
                      ✓ PLANO CONTRATADO
                    </div>
                  ) : (
                    <PixelButton
                      variant="primary"
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        if (onSelectITOption) {
                          onSelectITOption(option.id);
                        } else if (onSetITSupportService) {
                          onSetITSupportService('outsourced');
                        }
                      }}
                    >
                      Contratar ({formatCurrency(option.monthlyCost)})
                    </PixelButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabela de Extrato de Movimentações */}
      <PixelCard title="Extrato Financeiro da Companhia">
        <TransactionTable>
          <div className="grid grid-cols-12 text-[10px] font-pixel text-slate-400 border-b border-slate-700 pb-2 mb-2">
            <span className="col-span-2">DATA</span>
            <span className="col-span-2">TIPO</span>
            <span className="col-span-6">DESCRIÇÃO</span>
            <span className="col-span-2 text-right">VALOR</span>
          </div>
          <div className="space-y-2">
            {history.map((record) => (
              <div
                key={record.id}
                className="grid grid-cols-12 text-xs font-mono items-center border-b border-slate-800/80 pb-1.5"
              >
                <span className="col-span-2 text-slate-400 font-retro text-sm">
                  Dia {record.day.toString().padStart(2, '0')}/Mês {record.month.toString().padStart(2, '0')}
                </span>
                <span className="col-span-2">
                  <span
                    className={`text-[9px] font-pixel px-1.5 py-0.5 rounded ${
                      record.type === 'revenue' ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'
                    }`}
                  >
                    {record.type === 'revenue' ? 'ENTRADA' : 'SAÍDA'}
                  </span>
                </span>
                <span className="col-span-6 text-slate-200 truncate">{record.description}</span>
                <span
                  className={`col-span-2 text-right font-bold ${
                    record.type === 'revenue' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {record.type === 'revenue' ? '+' : '-'} {formatCurrency(record.amount)}
                </span>
              </div>
            ))}
          </div>
        </TransactionTable>
      </PixelCard>
    </LedgerContainer>
  );
};
