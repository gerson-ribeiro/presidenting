import React from 'react';
import { MoneyContainer, CashValue, DebtIndicator } from './style';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { Coins, AlertTriangle } from 'lucide-react';
import { PixelTooltip } from '@/UI/Components/atom/PixelTooltip';

export interface MoneyDisplayProps {
  cash: number;
  totalDebt?: number;
}

export const MoneyDisplay: React.FC<MoneyDisplayProps> = ({ cash, totalDebt }) => {
  const isNegative = cash < 0;

  return (
    <MoneyContainer>
      <div className="flex items-center gap-1">
        <CashValue $isNegative={isNegative} title="Saldo Atual em Caixa">
          <Coins size={16} />
          {formatCurrency(cash)}
        </CashValue>
        <PixelTooltip
          title="Saldo em Caixa"
          content="Capital de giro líquido da empresa. Se for negativo, novos colaboradores não podem ser contratados."
        />
      </div>
      {totalDebt !== undefined && totalDebt > 0 && (
        <div className="flex items-center gap-1">
          <DebtIndicator title="Dívida do Empréstimo Bancário Inicial">
            <AlertTriangle size={12} className="inline mr-1" />
            Dívida: {formatCurrency(totalDebt)}
          </DebtIndicator>
          <PixelTooltip
            title="Dívida Bancária Inicial"
            content="Total devido ao banco decorrente do empréstimo de abertura da empresa. Parcelas debitadas todo dia 01."
          />
        </div>
      )}
    </MoneyContainer>
  );
};
