import React, { useState } from 'react';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import {
  ModalContent,
  TabNavigation,
  TabButton,
  CurrentBuildingCard,
  UpgradeCard,
  RelocationCard,
  ProgressBarContainer,
  ProgressBarFill,
} from './style';
import type { CompanyState } from '@/Core/Redux/slices/companySlice';
import type { FinanceState } from '@/Core/Redux/slices/financeSlice';
import type { OfficeBuildingOption, OfficeComfortUpgradeId } from '@/Shared/Types';
import {
  OFFICE_CATALOG,
  COMFORT_UPGRADES,
  RELOCATION_FREIGHT_COST,
} from '@/Shared/Constants/officeCatalog';
import { formatCurrency } from '@/Shared/Utils/formatters';
import {
  Building,
  Hammer,
  Sparkles,
  Truck,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';

export interface OfficeRenovationModalProps {
  isOpen: boolean;
  onClose: () => void;
  company: CompanyState;
  finance: FinanceState;
  hasCltCleaner?: boolean;
  onPerformRenovation: () => void;
  onSetCleaningService?: (service: 'none' | 'clt_cleaner' | 'outsourced') => void;
  onBuyComfortUpgrade: (upgradeId: OfficeComfortUpgradeId) => void;
  onRelocateOffice: (newOffice: OfficeBuildingOption) => void;
}

export const OfficeRenovationModal: React.FC<OfficeRenovationModalProps> = ({
  isOpen,
  onClose,
  company,
  finance,
  hasCltCleaner = false,
  onPerformRenovation,
  onSetCleaningService,
  onBuyComfortUpgrade,
  onRelocateOffice,
}) => {
  const [activeTab, setActiveTab] = useState<'obras' | 'limpeza' | 'conforto' | 'mudanca'>('obras');

  const building = company.officeBuilding;
  if (!building) return null;

  const currentDesks = company.workstations.length;
  const currentMax = company.currentOfficeMaxDesks || building.baseDesks;
  const ceilingMax = building.maxDesks;
  const capacityPercent = Math.round((currentDesks / currentMax) * 100);
  const ceilingPercent = Math.round((currentMax / ceilingMax) * 100);

  const canRenovate = building.isExpandable && currentMax < ceilingMax && !!building.expansionPlan;
  const renovationPlan = building.expansionPlan;
  const canAffordRenovation = renovationPlan ? finance.cash >= renovationPlan.cost : false;

  return (
    <PixelModal
      isOpen={isOpen}
      onClose={onClose}
      title="🏗️ GESTÃO PREDIAL, REFORMAS & SEDE"
      maxWidth="780px"
      borderColor="#eab308"
    >
      <ModalContent>
        {/* Navegação entre Abas */}
        <TabNavigation>
          <TabButton
            $isActive={activeTab === 'obras'}
            onClick={() => setActiveTab('obras')}
          >
            <Hammer size={12} className="inline mr-1" /> 1. Alugar Salas & Anexos
          </TabButton>
          <TabButton
            $isActive={activeTab === 'limpeza'}
            onClick={() => setActiveTab('limpeza')}
          >
            <Sparkles size={12} className="inline mr-1" /> 2. Limpeza & Condomínio
          </TabButton>
          <TabButton
            $isActive={activeTab === 'conforto'}
            onClick={() => setActiveTab('conforto')}
          >
            <Sparkles size={12} className="inline mr-1" /> 3. Conforto & Climatização
          </TabButton>
          <TabButton
            $isActive={activeTab === 'mudanca'}
            onClick={() => setActiveTab('mudanca')}
          >
            <Truck size={12} className="inline mr-1" /> 4. Mudar de Sede
          </TabButton>
        </TabNavigation>

        {/* Resumo Rápido da Sede Atual */}
        <CurrentBuildingCard>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Building size={16} className="text-amber-400" />
                <h4 className="font-pixel text-xs text-white">{building.name}</h4>
                <PixelBadge bg="#0284c7">
                  {'★'.repeat(building.prestigeLevel)} Prestígio
                </PixelBadge>
              </div>
              <p className="font-screen text-xs text-slate-300 mt-1">
                Aluguel Mensal: <strong className="text-rose-400">{formatCurrency(building.monthlyRent)}/mês</strong>
                {company.condoFee > 0 && (
                  <span className="ml-2 text-slate-400">
                    • Condomínio: <strong className="text-amber-400">{formatCurrency(company.condoFee)}/mês</strong>
                  </span>
                )}
              </p>
            </div>

            <div className="text-right">
              <span className="font-pixel text-[9px] text-slate-400 block">CAIXA DISPONÍVEL:</span>
              <span className="font-pixel text-xs text-emerald-400 font-bold">
                {formatCurrency(finance.cash)}
              </span>
            </div>
          </div>

          {/* Barra de Capacidade Física Atual */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300">
                Ocupação Atual: <strong>{currentDesks} mesas instaladas</strong>
              </span>
              <span className="text-amber-300 font-bold">
                Liberadas: {currentMax} / Teto Máximo: {ceilingMax} mesas
              </span>
            </div>
            <ProgressBarContainer>
              <ProgressBarFill
                $percent={capacityPercent}
                $color={capacityPercent >= 100 ? '#ef4444' : '#38bdf8'}
              />
            </ProgressBarContainer>
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>{capacityPercent}% das mesas liberadas estão ocupadas</span>
              <span>{ceilingPercent}% da capacidade máxima total do imóvel liberada</span>
            </div>
          </div>
        </CurrentBuildingCard>

        {/* ABA 1: ALUGAR SALAS & ANEXOS */}
        {activeTab === 'obras' && (
          <div className="flex flex-col gap-4">
            <div>
              <h4 className="font-pixel text-xs text-amber-300 flex items-center gap-2">
                <Hammer size={14} /> EXPANSÃO FÍSICA: ALUGUEL DE SALAS & CONJUNTOS ANEXOS
              </h4>
              <p className="font-screen text-xs text-slate-400 mt-1">
                Em edifícios comerciais, você não faz obras de alvenaria: aluga salas conjugadas e anexos adicionais para acomodar mais mesas.
              </p>
            </div>

            {/* Lista de Unidades Físicas Atuais */}
            {company.physicalUnits && company.physicalUnits.length > 0 && (
              <div className="space-y-1.5">
                <span className="font-pixel text-[9px] text-slate-400 block">
                  CONJUNTOS & SALAS LOCADOS ATUALMENTE:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {company.physicalUnits.map((unit) => (
                    <div
                      key={unit.id}
                      className="p-2.5 bg-slate-950 border border-slate-800 flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-pixel text-[9px] text-white">{unit.name}</span>
                          {unit.isMainUnit && <PixelBadge bg="#0284c7">SEDE PRINCIPAL</PixelBadge>}
                        </div>
                        <p className="font-screen text-[10px] text-slate-400 mt-0.5">
                          Capacidade: {unit.desksCapacity} mesas • Aluguel: {formatCurrency(unit.monthlyRent)}/mês
                        </p>
                      </div>
                      {unit.condoFee > 0 && (
                        <span className="font-screen text-[9px] text-amber-400">
                          Cond: {formatCurrency(unit.condoFee)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {canRenovate && renovationPlan ? (
              <div className="bg-slate-900 border-2 border-yellow-500/80 p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="font-pixel text-xs text-yellow-400">
                      PRÓXIMO CONJUNTO / SALA ANEXA DISPONÍVEL:
                    </h5>
                    <p className="font-screen text-xs text-white mt-1">
                      {renovationPlan.description}
                    </p>
                  </div>
                  <PixelBadge bg="#d97706">
                    +{renovationPlan.addedDesks} MESAS
                  </PixelBadge>
                </div>

                <div className="bg-slate-950 p-3 border border-slate-700 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Investimento / Caução Inicial:</span>
                    <span className="font-bold text-rose-400">
                      {formatCurrency(renovationPlan.cost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Nova Capacidade Liberada:</span>
                    <span className="font-bold text-sky-400">
                      {currentMax} ➔ {currentMax + renovationPlan.addedDesks} mesas
                    </span>
                  </div>
                  {renovationPlan.rentIncrease && renovationPlan.rentIncrease > 0 ? (
                    <div className="flex justify-between text-amber-300">
                      <span>Reajuste no Aluguel Mensal:</span>
                      <span>+{formatCurrency(renovationPlan.rentIncrease)}/mês</span>
                    </div>
                  ) : null}
                </div>

                <div className="flex justify-end pt-2">
                  <PixelButton
                    variant="gold"
                    size="md"
                    disabled={!canAffordRenovation}
                    onClick={onPerformRenovation}
                  >
                    <Hammer size={14} className="inline mr-1" />
                    Contratar Reforma (+{renovationPlan.addedDesks} mesas por {formatCurrency(renovationPlan.cost)})
                  </PixelButton>
                </div>
                {!canAffordRenovation && (
                  <p className="font-screen text-[11px] text-rose-400 text-right">
                    ⚠️ Saldo em caixa insuficiente para contratar esta obra.
                  </p>
                )}
              </div>
            ) : !building.isExpandable ? (
              <div className="p-4 bg-slate-900 border-2 border-rose-800 text-center space-y-2">
                <PixelBadge bg="#dc2626">IMÓVEL RÍGIDO (NÃO EXPANSÍVEL)</PixelBadge>
                <p className="font-screen text-xs text-slate-300">
                  Este imóvel (ex: garagem suburbana) atingiu sua limitação física definitiva ({ceilingMax} mesas).
                </p>
                <p className="font-screen text-xs text-amber-300">
                  Para acomodar uma equipe maior, acesse a aba <strong>&ldquo;4. Mudar de Sede&rdquo;</strong> e alugue um imóvel corporativo mais amplo.
                </p>
              </div>
            ) : (
              <div className="p-4 bg-slate-900 border-2 border-emerald-700 text-center space-y-2">
                <PixelBadge bg="#16a34a">TETO MÁXIMO ATINGIDO</PixelBadge>
                <p className="font-screen text-xs text-slate-300">
                  Todas as salas e anexos disponíveis para este endereço foram alugados! Capacidade máxima liberada: <strong>{ceilingMax} mesas</strong>.
                </p>
                <p className="font-screen text-xs text-amber-300">
                  Para continuar a expansão do seu império, mude para uma laje corporativa maior.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ABA 2: LIMPEZA & CONDOMÍNIO */}
        {activeTab === 'limpeza' && (
          <div className="flex flex-col gap-4">
            <div>
              <h4 className="font-pixel text-xs text-amber-300 flex items-center gap-2">
                <Sparkles size={14} /> REGRAS CONDOMINIAIS & HIGIENE PREDIAL
              </h4>
              <p className="font-screen text-xs text-slate-400 mt-1">
                Condomínios comerciais exigem a conservação das salas. A ausência de limpeza gera advertência predial e MULTA DE R$ 800,00!
              </p>
            </div>

            {/* Medidor de Limpeza Atual */}
            <div className="p-4 bg-slate-900 border border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-pixel text-xs text-white">Nível de Higiene do Escritório:</span>
                  <p className="font-screen text-xs text-slate-400 mt-0.5">
                    Decai 15% ao dia se não houver funcionário CLT ou empresa terceirizada.
                  </p>
                </div>
                <span
                  className={`font-pixel text-sm font-bold ${
                    company.cleanlinessLevel < 20
                      ? 'text-rose-400'
                      : company.cleanlinessLevel < 40
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {company.cleanlinessLevel}%
                </span>
              </div>

              <ProgressBarContainer>
                <ProgressBarFill
                  $percent={company.cleanlinessLevel}
                  $color={
                    company.cleanlinessLevel < 20
                      ? '#ef4444'
                      : company.cleanlinessLevel < 40
                      ? '#f59e0b'
                      : '#10b981'
                  }
                />
              </ProgressBarContainer>

              <div className="flex justify-between font-screen text-[10px] text-slate-400">
                <span>0% Multa Crítica (R$ 800)</span>
                <span>40% Advertência do Síndico</span>
                <span>100% Impecável</span>
              </div>
            </div>

            {/* Serviços e Prestadores */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Opção 1: Terceirizada */}
              <div className="p-3 bg-slate-900 border border-slate-700 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-pixel text-[10px] text-amber-300">EMPRESA TERCEIRIZADA</span>
                    <PixelBadge bg={company.cleaningServiceType === 'outsourced' ? '#059669' : '#334155'}>
                      {company.cleaningServiceType === 'outsourced' ? 'ATIVO' : 'INATIVO'}
                    </PixelBadge>
                  </div>
                  <p className="font-screen text-xs text-slate-300">
                    Contrata equipe predial terceirizada. Custa <strong>R$ 450,00/mês</strong> debitados no dia 1º de cada mês.
                  </p>
                </div>

                <div>
                  {company.cleaningServiceType === 'outsourced' ? (
                    <PixelButton
                      variant="danger"
                      size="sm"
                      onClick={() => onSetCleaningService && onSetCleaningService('none')}
                    >
                      Cancelar Contrato Terceirizado
                    </PixelButton>
                  ) : (
                    <PixelButton
                      variant="gold"
                      size="sm"
                      onClick={() => onSetCleaningService && onSetCleaningService('outsourced')}
                    >
                      Contratar Terceirizada (R$ 450/mês)
                    </PixelButton>
                  )}
                </div>
              </div>

              {/* Opção 2: Auxiliar CLT */}
              <div className="p-3 bg-slate-900 border border-slate-700 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-pixel text-[10px] text-sky-300">AUXILIAR DE LIMPEZA CLT</span>
                    <PixelBadge bg={hasCltCleaner ? '#059669' : '#334155'}>
                      {hasCltCleaner ? 'EMPREGADO ATIVO' : 'SEM AUXILIAR'}
                    </PixelBadge>
                  </div>
                  <p className="font-screen text-xs text-slate-300">
                    {hasCltCleaner
                      ? 'Você possui um colaborador com cargo de Auxiliar cuidando da conservação do escritório.'
                      : 'Você pode admitir um profissional CLT com cargo de Auxiliar na aba de Recrutamento.'}
                  </p>
                </div>

                <div className="font-screen text-[10px] text-slate-400">
                  {hasCltCleaner ? '✅ Higiene garantida pela equipe interna' : '💡 Dica: Auxiliares CLT também mantêm o escritório limpo'}
                </div>
              </div>
            </div>

            {/* Histórico de Infrações */}
            {company.condoViolationsCount > 0 && (
              <div className="p-3 bg-rose-950/40 border border-rose-800 text-rose-300 text-xs flex items-center justify-between">
                <span>⚠️ Multas de condomínio sofridas até o momento:</span>
                <span className="font-pixel font-bold text-rose-400">{company.condoViolationsCount} (R$ {company.condoViolationsCount * 800})</span>
              </div>
            )}
          </div>
        )}

        {/* ABA 2: BENFEITORIAS DE CONFORTO */}
        {activeTab === 'conforto' && (
          <div className="flex flex-col gap-4">
            <div>
              <h4 className="font-pixel text-xs text-amber-300 flex items-center gap-2">
                <Sparkles size={14} /> UPGRADES DE CONFORTO, PRODUTIVIDADE E MORAL
              </h4>
              <p className="font-screen text-xs text-slate-400 mt-1">
                Instale melhorias permanentes para blindar o bem-estar e o foco dos seus colaboradores.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {COMFORT_UPGRADES.map((upgrade) => {
                const isInstalled = company.comfortUpgrades?.includes(upgrade.id);
                const canAfford = finance.cash >= upgrade.cost;

                return (
                  <UpgradeCard key={upgrade.id} $isInstalled={isInstalled}>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{upgrade.icon}</span>
                        {isInstalled ? (
                          <PixelBadge bg="#16a34a">
                            <CheckCircle size={10} className="inline mr-1" /> ATIVO
                          </PixelBadge>
                        ) : (
                          <span className="font-pixel text-xs text-yellow-400">
                            {formatCurrency(upgrade.cost)}
                          </span>
                        )}
                      </div>

                      <h5 className="font-pixel text-xs text-white mb-1">{upgrade.name}</h5>
                      <p className="font-screen text-xs text-slate-300">{upgrade.description}</p>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-700">
                      <div className="bg-slate-950/60 p-2 border border-slate-800 text-[11px] text-emerald-300 mb-3">
                        ⚡ <strong>Efeito:</strong> {upgrade.perkSummary}
                      </div>

                      {isInstalled ? (
                        <div className="text-center font-pixel text-[9px] text-emerald-400 py-1.5 bg-emerald-950/60 border border-emerald-800">
                          BENFEITORIA INSTALADA NO PRÉDIO
                        </div>
                      ) : (
                        <PixelButton
                          variant="primary"
                          size="sm"
                          disabled={!canAfford}
                          onClick={() => onBuyComfortUpgrade(upgrade.id)}
                        >
                          Instalar por {formatCurrency(upgrade.cost)}
                        </PixelButton>
                      )}
                    </div>
                  </UpgradeCard>
                );
              })}
            </div>
          </div>
        )}

        {/* ABA 3: MUDANÇA DE SEDE CORPORATIVA */}
        {activeTab === 'mudanca' && (
          <div className="flex flex-col gap-4">
            <div>
              <h4 className="font-pixel text-xs text-amber-300 flex items-center gap-2">
                <Truck size={14} /> RELOCAÇÃO & MUDANÇA DE SEDE CORPORATIVA
              </h4>
              <p className="font-screen text-xs text-slate-400 mt-1">
                Ao mudar de sede, suas mesas e funcionários são transportados pela transportadora parceira (Taxa fixa de carreto: {formatCurrency(RELOCATION_FREIGHT_COST)}).
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {OFFICE_CATALOG.filter((o) => o.id !== building.id).map((targetOffice) => {
                const isBlockedByCapacity = currentDesks > targetOffice.baseDesks;
                const totalRelocationCost = targetOffice.initialDeposit + RELOCATION_FREIGHT_COST;
                const canAfford = finance.cash >= totalRelocationCost;

                return (
                  <RelocationCard
                    key={targetOffice.id}
                    $isBlocked={isBlockedByCapacity}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-pixel text-xs text-white">{targetOffice.name}</h5>
                          <PixelBadge bg="#0284c7">
                            {'★'.repeat(targetOffice.prestigeLevel)} Prestígio
                          </PixelBadge>
                          {targetOffice.isExpandable ? (
                            <PixelBadge bg="#065f46">Expansível até {targetOffice.maxDesks} mesas</PixelBadge>
                          ) : (
                            <PixelBadge bg="#7f1d1d">Capacidade Fixa: {targetOffice.baseDesks} mesas</PixelBadge>
                          )}
                        </div>
                        <p className="font-screen text-xs text-slate-300 mt-1">
                          {targetOffice.description}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-screen text-xs text-slate-400 block">Novo Aluguel:</span>
                        <span className="font-pixel text-xs text-rose-400 font-bold">
                          {formatCurrency(targetOffice.monthlyRent)}/mês
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-950 p-2.5 border border-slate-800 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Caução Inicial:</span>
                        <span className="text-amber-300 font-bold">{formatCurrency(targetOffice.initialDeposit)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Taxa de Frete/Carreto:</span>
                        <span className="text-slate-300 font-bold">{formatCurrency(RELOCATION_FREIGHT_COST)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Custo Total Imediato:</span>
                        <span className="text-yellow-400 font-bold">{formatCurrency(totalRelocationCost)}</span>
                      </div>
                    </div>

                    {isBlockedByCapacity ? (
                      <div className="p-2 bg-rose-950/80 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
                        <AlertTriangle size={16} className="shrink-0" />
                        <span>
                          Espaço insuficiente para sua infraestrutura atual: você possui <strong>{currentDesks} mesas instaladas</strong>, mas a sede de destino comporta inicialmente apenas <strong>{targetOffice.baseDesks} mesas</strong>.
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                        <span className="text-xs text-emerald-400">
                          ✓ Capacidade compatível para transferência imediata.
                        </span>

                        <PixelButton
                          variant="gold"
                          size="md"
                          disabled={!canAfford}
                          onClick={() => onRelocateOffice(targetOffice)}
                        >
                          <Truck size={14} className="inline mr-1" />
                          Alugar e Mudar de Sede ({formatCurrency(totalRelocationCost)})
                        </PixelButton>
                      </div>
                    )}
                  </RelocationCard>
                );
              })}
            </div>
          </div>
        )}
      </ModalContent>
    </PixelModal>
  );
};
