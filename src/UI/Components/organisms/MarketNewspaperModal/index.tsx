import React from 'react';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { formatCurrency } from '@/Shared/Utils/formatters';
import type {
  MarketNewsArticle,
  CompetitorCompany,
  StockHolding,
  MacroeconomicShock,
} from '@/Shared/Types';
import {
  NewspaperContainer,
  NewspaperHeader,
  NewspaperTitle,
  NewspaperMeta,
  TickerTape,
  TickerItem,
  MainHeadlineCard,
  MainHeadlineTitle,
  HeadlineBody,
  SecondaryNewsGrid,
  NewsCard,
  NewsCardTitle,
  NewsCardBody,
  PortfolioSummarySection,
  PortfolioTitle,
  ActionsBar,
} from './style';
import { TrendingUp, TrendingDown, Briefcase, Play, X, DollarSign } from 'lucide-react';

export interface MarketNewspaperModalProps {
  isOpen: boolean;
  onClose: () => void;
  day: number;
  news: MarketNewsArticle[];
  competitors: CompetitorCompany[];
  portfolio: Record<string, StockHolding>;
  activeMacroShock?: MacroeconomicShock | null;
  onStartDay?: () => void;
  onGoToMarket?: () => void;
}

const NewsIllustration: React.FC<{
  sentiment: 'bullish' | 'bearish' | 'neutral' | 'macro' | 'partnership' | string;
  size?: 'lg' | 'sm';
}> = ({ sentiment, size = 'lg' }) => {
  const isLarge = size === 'lg';
  const width = isLarge ? 140 : 44;
  const height = isLarge ? 90 : 32;

  if (sentiment === 'bullish') {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 140 90"
        className="shrink-0 border-2 border-emerald-700 bg-emerald-950/90 shadow-sm"
        shapeRendering="crispEdges"
      >
        <line x1="0" y1="22" x2="140" y2="22" stroke="#064e3b" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="0" y1="45" x2="140" y2="45" stroke="#064e3b" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="0" y1="68" x2="140" y2="68" stroke="#064e3b" strokeWidth="1" strokeDasharray="3 3" />
        <rect x="18" y="52" width="2" height="24" fill="#10b981" />
        <rect x="13" y="58" width="12" height="14" fill="#059669" stroke="#34d399" strokeWidth="1" />
        <rect x="42" y="38" width="2" height="28" fill="#10b981" />
        <rect x="37" y="44" width="12" height="16" fill="#059669" stroke="#34d399" strokeWidth="1" />
        <rect x="66" y="28" width="2" height="30" fill="#10b981" />
        <rect x="61" y="32" width="12" height="20" fill="#059669" stroke="#34d399" strokeWidth="1" />
        <rect x="90" y="14" width="2" height="34" fill="#34d399" />
        <rect x="85" y="18" width="12" height="24" fill="#10b981" stroke="#6ee7b7" strokeWidth="1" />
        <polygon points="122,14 114,24 118,24 118,42 126,42 126,24 130,24" fill="#34d399" stroke="#064e3b" strokeWidth="1" />
        <rect x="8" y="8" width="14" height="14" fill="#fbbf24" stroke="#78350f" strokeWidth="1" />
        <text x="12" y="19" fill="#78350f" fontSize="10" fontFamily="'Press Start 2P', monospace" fontWeight="bold">$</text>
        <text x="26" y="18" fill="#6ee7b7" fontSize="8" fontFamily="'Silkscreen', monospace">ALTA +12%</text>
      </svg>
    );
  }

  if (sentiment === 'bearish') {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 140 90"
        className="shrink-0 border-2 border-rose-700 bg-rose-950/90 shadow-sm"
        shapeRendering="crispEdges"
      >
        <line x1="0" y1="22" x2="140" y2="22" stroke="#4c0519" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="0" y1="45" x2="140" y2="45" stroke="#4c0519" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="0" y1="68" x2="140" y2="68" stroke="#4c0519" strokeWidth="1" strokeDasharray="3 3" />
        <rect x="18" y="18" width="2" height="30" fill="#f43f5e" />
        <rect x="13" y="24" width="12" height="18" fill="#e11d48" stroke="#fb7185" strokeWidth="1" />
        <rect x="42" y="32" width="2" height="32" fill="#f43f5e" />
        <rect x="37" y="38" width="12" height="20" fill="#e11d48" stroke="#fb7185" strokeWidth="1" />
        <rect x="66" y="46" width="2" height="30" fill="#f43f5e" />
        <rect x="61" y="50" width="12" height="20" fill="#be123c" stroke="#f43f5e" strokeWidth="1" />
        <rect x="90" y="58" width="2" height="26" fill="#e11d48" />
        <rect x="85" y="62" width="12" height="18" fill="#9f1239" stroke="#fda4af" strokeWidth="1" />
        <polygon points="122,76 114,64 118,64 118,46 126,46 126,64 130,64" fill="#f43f5e" stroke="#4c0519" strokeWidth="1" />
        <polygon points="15,6 6,24 24,24" fill="#fbbf24" stroke="#78350f" strokeWidth="1" />
        <text x="13" y="21" fill="#000" fontSize="10" fontFamily="monospace" fontWeight="bold">!</text>
        <text x="28" y="18" fill="#fda4af" fontSize="8" fontFamily="'Silkscreen', monospace">QUEDA -9%</text>
      </svg>
    );
  }

  if (sentiment === 'partnership') {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 140 90"
        className="shrink-0 border-2 border-indigo-700 bg-indigo-950/90 shadow-sm"
        shapeRendering="crispEdges"
      >
        <rect x="0" y="0" width="140" height="90" fill="#1e1b4b" />
        <rect x="18" y="14" width="44" height="60" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
        <line x1="26" y1="26" x2="52" y2="26" stroke="#92400e" strokeWidth="2" />
        <line x1="26" y1="36" x2="52" y2="36" stroke="#92400e" strokeWidth="2" />
        <line x1="26" y1="46" x2="44" y2="46" stroke="#92400e" strokeWidth="2" />
        <circle cx="48" cy="58" r="5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1" />
        <rect x="74" y="30" width="20" height="14" fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
        <rect x="94" y="34" width="22" height="14" fill="#38bdf8" stroke="#0369a1" strokeWidth="1" />
        <rect x="88" y="32" width="8" height="16" fill="#10b981" stroke="#065f46" strokeWidth="1" />
        <text x="74" y="20" fill="#a5b4fc" fontSize="8" fontFamily="'Silkscreen', monospace">PARCERIA</text>
        <text x="74" y="68" fill="#fef08a" fontSize="8" fontFamily="'Silkscreen', monospace">CONTRATO</text>
      </svg>
    );
  }

  // Default: Macro/Panorama
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 140 90"
      className="shrink-0 border-2 border-amber-800 bg-amber-950/90 shadow-sm"
      shapeRendering="crispEdges"
    >
      <rect x="0" y="0" width="140" height="90" fill="#292524" />
      <rect x="20" y="22" width="100" height="8" fill="#e7e5e4" stroke="#78716c" strokeWidth="1" />
      <polygon points="70,8 14,22 126,22" fill="#d6d3d1" stroke="#78716c" strokeWidth="1" />
      <rect x="26" y="30" width="10" height="38" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="1" />
      <rect x="52" y="30" width="10" height="38" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="1" />
      <rect x="78" y="30" width="10" height="38" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="1" />
      <rect x="104" y="30" width="10" height="38" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="1" />
      <rect x="18" y="68" width="104" height="12" fill="#d6d3d1" stroke="#78716c" strokeWidth="1" />
      <text x="44" y="78" fill="#1c1917" fontSize="7" fontFamily="'Press Start 2P', monospace">BOLSA</text>
    </svg>
  );
};

export const MarketNewspaperModal: React.FC<MarketNewspaperModalProps> = ({
  isOpen,
  onClose,
  day,
  news,
  competitors,
  portfolio,
  activeMacroShock,
  onStartDay,
  onGoToMarket,
}) => {
  if (!isOpen) return null;

  const mainArticle = news[0] || null;
  const secondaryArticles = news.slice(1);

  // Cálculos do Portfólio do Jogador
  let totalInvested = 0;
  let currentPortfolioValue = 0;
  const holdingsList = Object.values(portfolio).filter((h) => h.sharesCount > 0);

  holdingsList.forEach((holding) => {
    const comp = competitors.find((c) => c.id === holding.companyId);
    if (comp) {
      totalInvested += holding.totalInvested;
      currentPortfolioValue += holding.sharesCount * comp.stockPrice;
    }
  });

  const totalProfitLoss = currentPortfolioValue - totalInvested;
  const totalProfitLossPct =
    totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;

  return (
    <PixelModal
      isOpen={isOpen}
      onClose={onClose}
      title="🗞️ Gazeta dos Negócios & Mercado"
      maxWidth="840px"
    >
      <NewspaperContainer>
        <NewspaperHeader>
          <NewspaperTitle>Gazeta dos Negócios</NewspaperTitle>
          <NewspaperMeta>
            <span>Edição Ordinária Nº {day}</span>
            <span>Previsões Financeiras & Tendências de Mercado</span>
            <span>Faria Lima Pixelada</span>
          </NewspaperMeta>
        </NewspaperHeader>

        {/* Banner de Edição Extraordinária: Choque Macroeconômico Cômico */}
        {activeMacroShock && activeMacroShock.daysRemaining > 0 && (
          <div className="bg-rose-950/90 border-2 border-rose-500 p-3 mb-4 shadow-lg">
            <div className="flex flex-wrap items-center justify-between border-b border-rose-700/80 pb-1.5 mb-2 gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">{activeMacroShock.icon}</span>
                <span className="font-pixel text-[11px] text-rose-300">
                  🚨 EDIÇÃO EXTRAORDINÁRIA: {activeMacroShock.title.toUpperCase()}
                </span>
              </div>
              <PixelBadge bg="#b91c1c">
                {activeMacroShock.daysRemaining} {activeMacroShock.daysRemaining === 1 ? 'DIA RESTANTE' : 'DIAS RESTANTES'}
              </PixelBadge>
            </div>
            <h3 className="font-screen text-sm font-bold text-amber-200 mb-1">
              "{activeMacroShock.headline}"
            </h3>
            <p className="font-screen text-xs text-slate-200 mb-2">
              {activeMacroShock.description}
            </p>
            <div className="bg-black/50 p-2 border border-rose-800/60 font-screen text-xs italic text-amber-300 mb-2">
              {activeMacroShock.humorousQuote}
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-screen text-rose-200">
              <span className="font-bold text-white">Impactos Práticos no Negócio:</span>
              {activeMacroShock.effects.productionMultiplier && (
                <span className="bg-rose-900/60 px-1.5 py-0.5 border border-rose-700">
                  📦 Produção: {Math.round((activeMacroShock.effects.productionMultiplier - 1) * 100)}%
                </span>
              )}
              {activeMacroShock.effects.salesDemandMultiplier && (
                <span className="bg-rose-900/60 px-1.5 py-0.5 border border-rose-700">
                  💼 Vendas: {Math.round((activeMacroShock.effects.salesDemandMultiplier - 1) * 100)}%
                </span>
              )}
              {activeMacroShock.effects.rawMaterialCostMultiplier && (
                <span className="bg-rose-900/60 px-1.5 py-0.5 border border-rose-700">
                  🏷️ Insumos: +{Math.round((activeMacroShock.effects.rawMaterialCostMultiplier - 1) * 100)}%
                </span>
              )}
              {activeMacroShock.effects.sectorStockImpactPercent && (
                <span className="bg-rose-900/60 px-1.5 py-0.5 border border-rose-700">
                  📉 Ações ({activeMacroShock.sector}): {activeMacroShock.effects.sectorStockImpactPercent}%
                </span>
              )}
              {activeMacroShock.effects.dailyOverheadCost && (
                <span className="bg-rose-900/60 px-1.5 py-0.5 border border-rose-700">
                  💸 Despesa Extra: +{formatCurrency(activeMacroShock.effects.dailyOverheadCost)}/dia
                </span>
              )}
              {activeMacroShock.effects.employeeMoraleDeltaPerDay && (
                <span className="bg-rose-900/60 px-1.5 py-0.5 border border-rose-700">
                  ☕ Moral da Equipe: {activeMacroShock.effects.employeeMoraleDeltaPerDay > 0 ? '+' : ''}{activeMacroShock.effects.employeeMoraleDeltaPerDay}/dia
                </span>
              )}
            </div>
          </div>
        )}

        {/* Fita de Cotações do Pregão */}
        <TickerTape>
          {competitors.map((comp) => {
            const diff = comp.stockPrice - comp.stockPriceYesterday;
            const diffPct =
              comp.stockPriceYesterday > 0
                ? (diff / comp.stockPriceYesterday) * 100
                : 0;
            const isPositive = diff >= 0;

            return (
              <TickerItem key={comp.id}>
                <span className="text-amber-300 font-bold">{comp.ticker}:</span>
                <span>{formatCurrency(comp.stockPrice)}</span>
                <span
                  className={`flex items-center gap-0.5 text-[10px] ${
                    isPositive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {isPositive ? '+' : ''}
                  {diffPct.toFixed(1)}%
                </span>
              </TickerItem>
            );
          })}
        </TickerTape>

        {/* Manchete Principal */}
        {mainArticle && (
          <MainHeadlineCard>
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <PixelBadge
                bg={
                  mainArticle.sentiment === 'bullish'
                    ? '#059669'
                    : mainArticle.sentiment === 'bearish'
                    ? '#dc2626'
                    : '#0284c7'
                }
              >
                {mainArticle.sentiment === 'bullish'
                  ? '🚀 OPORTUNIDADE DE ALTA'
                  : mainArticle.sentiment === 'bearish'
                  ? '⚠️ ALERTA DE QUEDA'
                  : '📋 PANORAMA GERAL'}
              </PixelBadge>
              {mainArticle.ticker && (
                <span className="font-screen text-xs font-bold text-amber-900 bg-amber-200 px-2 py-0.5 border border-amber-400">
                  {mainArticle.ticker}
                </span>
              )}
              {mainArticle.expectedChangePercent !== 0 && (
                <span className="font-screen text-xs text-stone-700">
                  Impacto estimado: {mainArticle.expectedChangePercent > 0 ? '+' : ''}
                  {mainArticle.expectedChangePercent}% hoje
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <NewsIllustration sentiment={mainArticle.sentiment} size="lg" />
              <div className="flex-1 min-w-0">
                <MainHeadlineTitle>{mainArticle.headline}</MainHeadlineTitle>
                <HeadlineBody>{mainArticle.body}</HeadlineBody>
              </div>
            </div>
          </MainHeadlineCard>
        )}

        {/* Notícias Secundárias e Rumores */}
        {secondaryArticles.length > 0 && (
          <SecondaryNewsGrid>
            {secondaryArticles.map((article) => (
              <NewsCard key={article.id}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-screen text-[10px] font-bold text-amber-800 uppercase">
                    {article.category}
                  </span>
                  {article.ticker && (
                    <span className="font-screen text-[10px] bg-amber-200 text-amber-900 px-1 border border-amber-300">
                      {article.ticker}
                    </span>
                  )}
                </div>
                <div className="flex gap-2.5 items-start">
                  <NewsIllustration sentiment={article.sentiment} size="sm" />
                  <div className="flex-1 min-w-0">
                    <NewsCardTitle>{article.headline}</NewsCardTitle>
                    <NewsCardBody>{article.body}</NewsCardBody>
                  </div>
                </div>
              </NewsCard>
            ))}
          </SecondaryNewsGrid>
        )}

        {/* Rendimento e Carteira de Ações do Jogador */}
        <PortfolioSummarySection>
          <PortfolioTitle>
            <Briefcase size={14} />
            Desempenho da Sua Carteira de Ações
          </PortfolioTitle>
          {holdingsList.length === 0 ? (
            <p className="font-vt323 text-base text-indigo-900 m-0">
              Você ainda não possui ações de empresas concorrentes na carteira. Use a aba{' '}
              <strong>Mercado & Ações</strong> para comprar e vender papéis na bolsa!
            </p>
          ) : (
            <div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-indigo-950 font-screen text-xs mb-2">
                <div>
                  <span className="block text-[10px] text-indigo-700">Patrimônio em Ações</span>
                  <strong>{formatCurrency(currentPortfolioValue)}</strong>
                </div>
                <div>
                  <span className="block text-[10px] text-indigo-700">Total Investido</span>
                  <strong>{formatCurrency(totalInvested)}</strong>
                </div>
                <div>
                  <span className="block text-[10px] text-indigo-700">Lucro / Prejuízo</span>
                  <strong className={totalProfitLoss >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                    {totalProfitLoss >= 0 ? '+' : ''}
                    {formatCurrency(totalProfitLoss)}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] text-indigo-700">Rentabilidade</span>
                  <strong className={totalProfitLossPct >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                    {totalProfitLossPct >= 0 ? '+' : ''}
                    {totalProfitLossPct.toFixed(1)}%
                  </strong>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {holdingsList.map((h) => {
                  const comp = competitors.find((c) => c.id === h.companyId);
                  if (!comp) return null;
                  const curVal = h.sharesCount * comp.stockPrice;
                  const profit = curVal - h.totalInvested;
                  return (
                    <div
                      key={h.companyId}
                      className="bg-white border border-indigo-300 px-2 py-1 text-xs font-screen text-slate-800"
                    >
                      <strong>{comp.ticker}:</strong> {h.sharesCount} cotas • {formatCurrency(curVal)}{' '}
                      <span className={profit >= 0 ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                        ({profit >= 0 ? '+' : ''}{formatCurrency(profit)})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </PortfolioSummarySection>

        {/* Rodapé de Ações */}
        <ActionsBar>
          <PixelButton variant="secondary" onClick={onClose}>
            <X size={14} />
            Fechar Jornal
          </PixelButton>

          {onGoToMarket && (
            <PixelButton
              variant="primary"
              onClick={() => {
                onClose();
                onGoToMarket();
              }}
            >
              <DollarSign size={14} />
              Negociar na Bolsa & Consultorias
            </PixelButton>
          )}

          {onStartDay && (
            <PixelButton variant="success" onClick={onStartDay}>
              <Play size={14} />
              Iniciar Expediente
            </PixelButton>
          )}
        </ActionsBar>
      </NewspaperContainer>
    </PixelModal>
  );
};
