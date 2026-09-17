import React from 'react';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { RecapContainer, StatGrid, StatCard, RecapEventBox } from './style';
import type { DayRecapData } from '@/Shared/Types';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { TrendingUp, TrendingDown, DollarSign, Package, AlertTriangle, Smile, CalendarCheck } from 'lucide-react';

export interface DayRecapModalProps {
  isOpen: boolean;
  recapData: DayRecapData | null;
  onAdvanceDay: () => void;
}

export const DayRecapModal: React.FC<DayRecapModalProps> = ({
  isOpen,
  recapData,
  onAdvanceDay,
}) => {
  if (!isOpen || !recapData) return null;

  const isProfit = recapData.netProfit >= 0;

  return (
    <PixelModal
      isOpen={isOpen}
      title={`FECHAMENTO DO EXPEDIENTE - DIA ${recapData.day}`}
      borderColor={isProfit ? '#16a34a' : '#dc2626'}
      maxWidth="620px"
    >
      <RecapContainer>
        <div className="flex items-center justify-between border-b-2 border-slate-700 pb-3">
          <div>
            <h3 className="font-pixel text-sm text-white flex items-center gap-2">
              <CalendarCheck size={18} className="text-sky-400" />
              BALANÇO FINANCEIRO DIÁRIO
            </h3>
            <p className="font-screen text-xs text-slate-400 mt-1">
              Todos os colaboradores encerraram suas atividades e bateram o ponto.
            </p>
          </div>
          <div className={`px-3 py-1.5 font-pixel text-xs border-2 ${isProfit ? 'bg-emerald-950 border-emerald-500 text-emerald-300' : 'bg-rose-950 border-rose-500 text-rose-300'}`}>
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

        {recapData.notableEvent && (
          <RecapEventBox>
            <span className="text-xl">📢</span>
            <div>
              <h5 className="font-pixel text-[10px] text-amber-400 uppercase">Acontecimento Notável:</h5>
              <p className="font-screen text-xs text-slate-300 mt-0.5">{recapData.notableEvent}</p>
            </div>
          </RecapEventBox>
        )}

        <div className="flex justify-end pt-2">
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
