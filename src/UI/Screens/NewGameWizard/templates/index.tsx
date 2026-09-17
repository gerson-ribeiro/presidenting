import React from 'react';
import {
  WizardContainer,
  WizardHeader,
  StepProgressBar,
  StepBadge,
  WizardBody,
  SelectionCard,
  WizardFooter,
} from './style';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';
import {
  useNewGameWizard,
  OFFICE_OPTIONS,
  AVAILABLE_PRODUCTS,
  INITIAL_CANDIDATES,
} from '../hooks/useNewGameWizard';
import { formatCurrency, getRoleTitle } from '@/Shared/Utils/formatters';
import {
  Building,
  Monitor,
  Package,
  Globe,
  Store,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  DollarSign,
  Briefcase,
  AlertCircle,
} from 'lucide-react';

export const NewGameWizardTemplate: React.FC = () => {
  const {
    currentStep,
    companyName,
    setCompanyName,
    selectedOffice,
    setSelectedOffice,
    selectedProductIds,
    handleToggleProduct,
    salesChannel,
    setSalesChannel,
    desksToBuy,
    setDesksToBuy,
    selectedCandidateIds,
    handleToggleCandidate,
    depositCost,
    desksCost,
    remainingCash,
    handleNextStep,
    handlePrevStep,
    handleCancel,
    handleGrandOpening,
  } = useNewGameWizard();

  const stepsList = [
    '1. Sede & Imóvel',
    '2. Produtos & Canal',
    '3. Mobília & PCs',
    '4. Equipe CLT',
    '5. Inauguração',
  ];

  return (
    <WizardContainer>
      {/* Top Header */}
      <WizardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-yellow-500 text-black font-pixel text-xs font-bold">
            NOVO JOGO
          </div>
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-white">
              PLANO DE NEGÓCIOS & CRIAÇÃO DA EMPRESA
            </h2>
            <p className="font-screen text-[10px] text-slate-400">
              Configure os pilares da sua empresa antes de assumir a presidência.
            </p>
          </div>
        </div>

        <StepProgressBar>
          {stepsList.map((stepName, idx) => {
            const stepNum = idx + 1;
            return (
              <StepBadge
                key={stepNum}
                $isActive={currentStep === stepNum}
                $isDone={currentStep > stepNum}
              >
                {stepName}
              </StepBadge>
            );
          })}
        </StepProgressBar>
      </WizardHeader>

      {/* Body Content by Step */}
      <WizardBody>
        {/* STEP 1: Sede & Nome */}
        {currentStep === 1 && (
          <div className="flex flex-col gap-5">
            <div className="bg-slate-900 border-2 border-slate-700 p-4">
              <label className="font-pixel text-xs text-sky-400 block mb-2">
                NOME DA SUA EMPRESA:
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ex: Minha Empresa S/A"
                className="w-full bg-slate-950 border-2 border-slate-600 px-3 py-2 text-white font-pixel text-sm focus:border-yellow-400 outline-none"
                maxLength={30}
              />
            </div>

            <div>
              <h3 className="font-pixel text-xs text-white mb-2 flex items-center gap-2">
                <Building size={16} className="text-amber-400" />
                ESCOLHA SUA SEDE CORPORATIVA:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {OFFICE_OPTIONS.map((office) => {
                  const isSelected = selectedOffice.id === office.id;
                  return (
                    <SelectionCard
                      key={office.id}
                      $isSelected={isSelected}
                      onClick={() => setSelectedOffice(office)}
                    >
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-pixel text-xs text-white">{office.name}</h4>
                          {isSelected && <Check size={16} className="text-sky-400" />}
                        </div>
                        <p className="font-screen text-xs text-slate-300 mb-3 min-h-[36px]">
                          {office.description}
                        </p>

                        <div className="space-y-1.5 pt-2 border-t border-slate-700 font-screen text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Aluguel Mensal:</span>
                            <span className="text-rose-400 font-bold">
                              {formatCurrency(office.monthlyRent)}/mês
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Caução Inicial:</span>
                            <span className="text-amber-300 font-bold">
                              {formatCurrency(office.initialDeposit)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Capacidade Máxima:</span>
                            <span className="text-sky-300 font-bold">
                              Até {office.maxDesks} Mesas
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-700/60">
                          <span className="font-pixel text-[9px] text-slate-400 block mb-1">
                            VANTAGENS:
                          </span>
                          <ul className="list-disc list-inside font-screen text-[10px] text-slate-300 space-y-0.5">
                            {office.perks.map((p, i) => (
                              <li key={i}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="mt-4 pt-2 flex justify-between items-center">
                        <span className="font-screen text-[10px] text-yellow-400">
                          {'★'.repeat(office.prestigeLevel)} Prestígio
                        </span>
                        <PixelBadge bg={isSelected ? '#0284c7' : '#334155'}>
                          {isSelected ? 'SELECIONADO' : 'ESCOLHER'}
                        </PixelBadge>
                      </div>
                    </SelectionCard>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Produtos & Canal */}
        {currentStep === 2 && (
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="font-pixel text-xs text-white mb-2 flex items-center gap-2">
                <Package size={16} className="text-amber-400" />
                SELECIONE OS PRODUTOS INICIAIS DO CATÁLOGO:
              </h3>
              <p className="font-screen text-xs text-slate-400 mb-3">
                Escolha ao menos um produto que sua empresa irá produzir e comercializar.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {AVAILABLE_PRODUCTS.map((prod) => {
                  const isSelected = selectedProductIds.includes(prod.id);
                  const margin = prod.salePrice - prod.productionCost;
                  return (
                    <SelectionCard
                      key={prod.id}
                      $isSelected={isSelected}
                      onClick={() => handleToggleProduct(prod.id)}
                    >
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-pixel text-xs text-white">{prod.name}</h4>
                          {isSelected && <Check size={16} className="text-sky-400" />}
                        </div>
                        <PixelBadge bg="#475569">{prod.category}</PixelBadge>

                        <div className="space-y-1 mt-3 pt-2 border-t border-slate-700 font-screen text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Custo Unitário:</span>
                            <span className="text-rose-400">{formatCurrency(prod.productionCost)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Preço de Venda:</span>
                            <span className="text-emerald-400">{formatCurrency(prod.salePrice)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Margem Bruta:</span>
                            <span className="text-sky-300 font-bold">
                              +{formatCurrency(margin)}/un
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Demanda de Mercado:</span>
                            <span className="text-amber-300">{prod.demandRate} un/dia</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-2 flex justify-end">
                        <PixelBadge bg={isSelected ? '#16a34a' : '#334155'}>
                          {isSelected ? 'ATIVO NO CATÁLOGO' : 'DESATIVADO'}
                        </PixelBadge>
                      </div>
                    </SelectionCard>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="font-pixel text-xs text-white mb-2 flex items-center gap-2">
                <Store size={16} className="text-sky-400" />
                CANAL PRINCIPAL DE VENDAS:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SelectionCard
                  $isSelected={salesChannel === 'online'}
                  onClick={() => setSalesChannel('online')}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-pixel text-xs text-white flex items-center gap-2">
                        <Globe size={16} className="text-sky-400" /> Vendas Online (E-Commerce)
                      </span>
                      {salesChannel === 'online' && <Check size={16} className="text-sky-400" />}
                    </div>
                    <p className="font-screen text-xs text-slate-300 mb-2">
                      Venda automatizada pela internet. Menores custos fixos, com foco em tráfego digital e embalagem rápida.
                    </p>
                    <div className="text-xs font-screen text-slate-400 space-y-1">
                      <div>Custo de Servidores: <span className="text-rose-400">R$ 400,00/mês</span></div>
                      <div>Exigência: 1 Analista de Vendas/Marketing</div>
                    </div>
                  </div>
                </SelectionCard>

                <SelectionCard
                  $isSelected={salesChannel === 'loja_fisica'}
                  onClick={() => setSalesChannel('loja_fisica')}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-pixel text-xs text-white flex items-center gap-2">
                        <Store size={16} className="text-amber-400" /> Loja Física & Showroom
                      </span>
                      {salesChannel === 'loja_fisica' && <Check size={16} className="text-sky-400" />}
                    </div>
                    <p className="font-screen text-xs text-slate-300 mb-2">
                      Ponto comercial com balcão de vendas presencial. Maior margem e conexão com o cliente local.
                    </p>
                    <div className="text-xs font-screen text-slate-400 space-y-1">
                      <div>Custo Adicional de Ponto: <span className="text-rose-400">R$ 1.200,00/mês</span></div>
                      <div>Exigência: Vendedores de balcão e atendimento presencial</div>
                    </div>
                  </div>
                </SelectionCard>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Mobília & Infraestrutura */}
        {currentStep === 3 && (
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="font-pixel text-xs text-white mb-2 flex items-center gap-2">
                <Monitor size={16} className="text-sky-400" />
                COMPRA DE ESTAÇÕES DE TRABALHO (MESAS + PCS):
              </h3>
              <p className="font-screen text-xs text-slate-400 mb-4">
                Pela lei CLT e ergonomia, cada colaborador contratado necessita obrigatoriamente de uma mesa individual com computador.
              </p>

              <div className="bg-slate-900 border-2 border-slate-700 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h4 className="font-pixel text-sm text-white mb-1">
                    Quantas mesas deseja instalar agora?
                  </h4>
                  <p className="font-screen text-xs text-slate-400">
                    Capacidade da sede ({selectedOffice.name}): até {selectedOffice.maxDesks} mesas.
                  </p>
                  <p className="font-screen text-xs text-amber-300 mt-1">
                    Custo por Estação Completa (Mesa + Cadeira + PC): R$ 800,00
                  </p>
                </div>

                <div className="flex items-center gap-4 bg-slate-950 border-2 border-slate-600 p-2">
                  <button
                    onClick={() => setDesksToBuy(Math.max(1, desksToBuy - 1))}
                    disabled={desksToBuy <= 1}
                    className="w-10 h-10 bg-slate-800 text-white font-pixel text-lg hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-pixel text-lg text-yellow-400 w-12 text-center">
                    {desksToBuy}
                  </span>
                  <button
                    onClick={() => setDesksToBuy(Math.min(selectedOffice.maxDesks, desksToBuy + 1))}
                    disabled={desksToBuy >= selectedOffice.maxDesks}
                    className="w-10 h-10 bg-slate-800 text-white font-pixel text-lg hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Financial deduction summary */}
            <div className="bg-slate-900/90 border-2 border-slate-700 p-4">
              <h4 className="font-pixel text-xs text-white mb-3 flex items-center gap-2">
                <DollarSign size={14} className="text-emerald-400" />
                IMPACTO NO EMPRÉSTIMO INICIAL (R$ 50.000,00):
              </h4>
              <div className="space-y-2 font-screen text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Empréstimo Bancário Contratado:</span>
                  <span className="text-emerald-400 font-bold">+R$ 50.000,00</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Caução do Imóvel ({selectedOffice.name}):</span>
                  <span className="text-rose-400">-{formatCurrency(depositCost)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Compra de {desksToBuy} Estação(ões) de Trabalho:</span>
                  <span className="text-rose-400">-{formatCurrency(desksCost)}</span>
                </div>
                <div className="pt-2 border-t border-slate-700 flex justify-between font-pixel text-xs">
                  <span className="text-white">Saldo em Caixa para Giro:</span>
                  <span className="text-yellow-400 font-bold">{formatCurrency(remainingCash)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Recrutamento Inicial */}
        {currentStep === 4 && (
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="font-pixel text-xs text-white mb-1 flex items-center gap-2">
                <Briefcase size={16} className="text-amber-400" />
                RECRUTAMENTO DA EQUIPE INICIAL CLT:
              </h3>
              <p className="font-screen text-xs text-slate-400">
                Você comprou {desksToBuy} mesa(s). Selecione até {desksToBuy} colaborador(es) para começar as operações.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {INITIAL_CANDIDATES.map((cand) => {
                const isSelected = selectedCandidateIds.includes(cand.id);
                return (
                  <SelectionCard
                    key={cand.id}
                    $isSelected={isSelected}
                    onClick={() => handleToggleCandidate(cand.id)}
                  >
                    <div className="flex items-start gap-3">
                      <PixelAvatar seed={cand.avatarSeed} size={56} mood="normal" />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-pixel text-xs text-white truncate">{cand.name}</h4>
                          {isSelected && <Check size={16} className="text-sky-400 shrink-0" />}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <PixelBadge bg="#1e3a8a">{getRoleTitle(cand.role)}</PixelBadge>
                          <PixelBadge bg="#065f46">{cand.department}</PixelBadge>
                        </div>
                        <div className="mt-2 font-screen text-xs text-rose-300">
                          Salário CLT: <strong>{formatCurrency(cand.salary)}/mês</strong>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-700 grid grid-cols-3 gap-2 text-center font-screen text-[10px]">
                      <div className="bg-slate-900 p-1 border border-slate-700">
                        <span className="text-slate-400 block">Competência</span>
                        <span className="font-pixel text-sky-400">{cand.skills.competence}%</span>
                      </div>
                      <div className="bg-slate-900 p-1 border border-slate-700">
                        <span className="text-slate-400 block">Lealdade</span>
                        <span className="font-pixel text-emerald-400">{cand.skills.loyalty}%</span>
                      </div>
                      <div className="bg-slate-900 p-1 border border-slate-700">
                        <span className="text-slate-400 block">Drama</span>
                        <span className="font-pixel text-amber-400">{cand.skills.drama}%</span>
                      </div>
                    </div>

                    <p className="mt-2 font-screen text-[10px] text-slate-400 italic">
                      &ldquo;{cand.currentThought}&rdquo;
                    </p>
                  </SelectionCard>
                );
              })}
            </div>

            {selectedCandidateIds.length > desksToBuy && (
              <div className="p-3 bg-rose-950 border border-rose-600 flex items-center gap-2 text-rose-300 font-screen text-xs">
                <AlertCircle size={16} />
                Atenção: Você tem mais candidatos selecionados ({selectedCandidateIds.length}) do que mesas compradas ({desksToBuy}).
              </div>
            )}
          </div>
        )}

        {/* STEP 5: Resumo e Inauguração */}
        {currentStep === 5 && (
          <div className="flex flex-col gap-5">
            <div className="p-4 bg-gradient-to-r from-amber-950/40 via-slate-900 to-sky-950/40 border-2 border-yellow-500 text-center">
              <Sparkles size={28} className="text-yellow-400 mx-auto mb-1 animate-bounce" />
              <h3 className="font-pixel text-sm text-yellow-400 uppercase">
                TUDO PRONTO PARA A INAUGURAÇÃO!
              </h3>
              <p className="font-screen text-xs text-slate-300 mt-1 max-w-lg mx-auto">
                Revise os números finais da sua nova corporação antes do corte da faixa inaugural.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-900 border-2 border-slate-700 p-4 space-y-3">
                <h4 className="font-pixel text-xs text-white border-b border-slate-700 pb-2">
                  ESTRUTURA CORPORATIVA
                </h4>
                <div className="font-screen text-xs space-y-2 text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Razão Social:</span>
                    <span className="text-white font-bold">{companyName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Sede Selecionada:</span>
                    <span className="text-sky-300">{selectedOffice.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Canal de Vendas:</span>
                    <span className="text-amber-300">
                      {salesChannel === 'online' ? 'Vendas Online (E-Commerce)' : 'Loja Física & Showroom'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Estações Instaladas:</span>
                    <span className="text-white">{desksToBuy} mesas com PC</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Equipe Inicial:</span>
                    <span className="text-emerald-300">{selectedCandidateIds.length} colaboradores CLT</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border-2 border-slate-700 p-4 space-y-3">
                <h4 className="font-pixel text-xs text-white border-b border-slate-700 pb-2">
                  BALANÇO INICIAL DE ABERTURA
                </h4>
                <div className="font-screen text-xs space-y-2 text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Empréstimo Bancário:</span>
                    <span className="text-emerald-400 font-bold">+R$ 50.000,00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Caução de Aluguel:</span>
                    <span className="text-rose-400">-{formatCurrency(depositCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Investimento em Mobília:</span>
                    <span className="text-rose-400">-{formatCurrency(desksCost)}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-700 flex justify-between font-pixel text-xs">
                    <span className="text-white">Caixa em Conta:</span>
                    <span className="text-yellow-400 font-bold">{formatCurrency(remainingCash)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </WizardBody>

      {/* Footer Navigation */}
      <WizardFooter>
        <div>
          {currentStep === 1 ? (
            <PixelButton variant="danger" size="sm" onClick={handleCancel}>
              Cancelar e Voltar ao Menu
            </PixelButton>
          ) : (
            <PixelButton variant="primary" size="sm" onClick={handlePrevStep}>
              <ChevronLeft size={14} className="inline mr-1" /> Voltar
            </PixelButton>
          )}
        </div>

        <div>
          {currentStep < 5 ? (
            <PixelButton variant="success" size="md" onClick={handleNextStep}>
              Próxima Etapa <ChevronRight size={14} className="inline ml-1" />
            </PixelButton>
          ) : (
            <PixelButton variant="gold" size="lg" onClick={handleGrandOpening}>
              🎉 CORTAR A FAIXA & INAUGURAR EMPRESA!
            </PixelButton>
          )}
        </div>
      </WizardFooter>
    </WizardContainer>
  );
};
