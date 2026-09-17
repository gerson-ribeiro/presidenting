import React from 'react';
import { MoneyContainer, CashValue, DebtIndicator } from './style';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { Coins, AlertTriangle } from 'lucide-react';

export interface MoneyDisplayProps {
  cash: number;
  totalDebt?: number;
}

export const MoneyDisplay: React.FC<MoneyDisplayProps> = ({ cash, totalDebt }) => {
  const isNegative = cash < 0;

  return (
    <MoneyContainer>
      <CashValue $isNegative={isNegative} title="Saldo Atual em Caixa">
        <Coins size={16} />
        {formatCurrency(cash)}
      </CashValue>
      {totalDebt !== undefined && totalDebt > 0 && (
        <DebtIndicator title="Dívida do Empréstimo Bancário Inicial">
          <AlertTriangle size={12} className="inline mr-1" />
          Dívida: {formatCurrency(totalDebt)}
        </DebtIndicator>
      )}
    </MoneyContainer>
  );
};
