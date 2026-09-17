import React from 'react';
import {
  LedgerContainer,
  SummaryGrid,
  SummaryBox,
  TransactionTable,
} from './style';
import type { FinancialRecord, BankLoan } from '@/Shared/Types';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelCard } from '@/UI/Components/atom/PixelCard';
import { Landmark } from 'lucide-react';

export interface FinancialLedgerProps {
  cash: number;
  bankLoan: BankLoan;
  monthlyRent: number;
  history: FinancialRecord[];
  monthRevenue: number;
  monthExpenses: number;
  onPayOffLoanChunk: () => void;
}

export const FinancialLedger: React.FC<FinancialLedgerProps> = ({
  cash,
  bankLoan,
  monthlyRent,
  history,
  monthRevenue,
  monthExpenses,
  onPayOffLoanChunk,
}) => {
  const netMonthly = monthRevenue - monthExpenses;

  return (
    <LedgerContainer>
      <SummaryGrid>
        <SummaryBox>
          <span className="font-screen text-xs text-slate-400">Saldo Atual Líquido</span>
          <span className={`font-pixel text-base ${cash >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
            {formatCurrency(cash)}
          </span>
          <span className="font-retro text-xs text-slate-500">Capital de giro disponível</span>
        </SummaryBox>

        <SummaryBox>
          <span className="font-screen text-xs text-slate-400">Empréstimo Bancário Inicial</span>
          <span className="font-pixel text-base text-amber-400">
            {formatCurrency(bankLoan.totalDebtRemaining)}
          </span>
          <span className="font-retro text-xs text-slate-400">
            {bankLoan.remainingInstallments} parcelas restantes de {formatCurrency(bankLoan.monthlyInstallment)}
          </span>
        </SummaryBox>

        <SummaryBox>
          <span className="font-screen text-xs text-slate-400">Aluguel do Imóvel</span>
          <span className="font-pixel text-base text-sky-400">{formatCurrency(monthlyRent)}/mês</span>
          <span className="font-retro text-xs text-slate-500">Debitado todo dia 01</span>
        </SummaryBox>

        <SummaryBox>
          <span className="font-screen text-xs text-slate-400">Resultado do Mês</span>
          <span className={`font-pixel text-base ${netMonthly >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {formatCurrency(netMonthly)}
          </span>
          <span className="font-retro text-xs text-slate-500">
            Rec: {formatCurrency(monthRevenue)} | Desp: {formatCurrency(monthExpenses)}
          </span>
        </SummaryBox>
      </SummaryGrid>

      {/* Ação de Amortização Extra de Empréstimo */}
      {bankLoan.remainingInstallments > 0 && (
        <div className="bg-slate-900 border border-amber-900/50 p-4 flex justify-between items-center">
          <div>
            <h4 className="font-pixel text-xs text-amber-300 flex items-center gap-2">
              <Landmark size={16} />
              Amortização Antecipada de Dívida Bancária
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
