import React from 'react';
import {
  WizardContainer,
  WizardHeader,
  StepProgressBar,
  StepBadge,
  WizardBody,
  SelectionCard,
  WizardFooter,
  ReactionBanner,
  ColorPickerButton,
  OptionSelectButton,
} from './style';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import {
  PixelAvatar,
  SKIN_TONES,
  HAIR_COLORS,
  SUIT_COLORS,
  TIE_COLORS,
} from '@/UI/Components/atom/PixelAvatar';
import { InsufficientDesksModal } from '@/UI/Components/organisms/InsufficientDesksModal';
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
  User,
  Smile,
  Frown,
  Meh,
} from 'lucide-react';

export const NewGameWizardTemplate: React.FC = () => {
  const {
    currentStep,
    president,
    updatePresidentField,
    currentPresidentMood,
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
    isInsufficientDesksModalOpen,
    handleCloseInsufficientModal,
    depositCost,
    desksCost,
    remainingCash,
    handleNextStep,
    handlePrevStep,
    handleCancel,
    handleGrandOpening,
  } = useNewGameWizard();

  const stepsList = [
    '1. Criar Presidente',
    '2. Sede & Imóvel',
    '3. Produtos & Canal',
    '4. Mobília & PCs',
    '5. Equipe CLT',
    '6. Inauguração',
  ];

  const getPresidentReactionText = () => {
    switch (currentStep) {
      case 2:
        if (selectedOffice.id === 'office-paulista') {
          return 'Andar na Paulista! Vista executiva digna de um império bilionário!';
        }
        if (selectedOffice.id === 'office-garagem') {
          return 'Garagem suburbana? Bem... Toda grande startup começou numa garagem humilde!';
        }
        return 'Conjunto comercial no Centro. Ótimo equilíbrio entre custos fixos e mobilidade!';
      case 3:
        return 'Catálogo definido e canal estratégico alinhado para gerar receita imediata!';
      case 4:
        if (remainingCash < 41000) {
          return 'Cuidado com os gastos... Cada estação consome nossa reserva de giro do empréstimo!';
        }
        return 'Estações de trabalho nos rigorosos padrões de ergonomia e fiscalização CLT.';
      case 5:
        if (selectedCandidateIds.length === desksToBuy) {
          return 'Equipe completa e alocada! Nenhuma mesa ociosa no expediente.';
        }
        return `Ainda temos ${desksToBuy - selectedCandidateIds.length} mesa(s) livre(s) para novas contratações.`;
      case 6:
        return 'Tudo pronto para o grande momento! Vamos cortar a faixa e iniciar o expediente!';
      default:
        return 'Pronto para liderar a empresa na selva tributária brasileira!';
    }
  };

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
              PLANO DE NEGÓCIOS & CRIAÇÃO DO PRESIDENTE
            </h2>
            <p className="font-screen text-[10px] text-slate-400">
              Personalize seu personagem e estruture os alicerces da sua corporação.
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
        {/* Reaction Banner for Steps 2 to 6 */}
        {currentStep > 1 && (
          <ReactionBanner>
            <PixelAvatar
              customization={president}
              mood={currentPresidentMood}
              size={48}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-pixel text-[10px] text-amber-300 truncate">
                  {president.name} (Presidente)
                </span>
                <PixelBadge bg={currentPresidentMood === 'happy' ? '#16a34a' : currentPresidentMood === 'stressed' ? '#dc2626' : '#0284c7'}>
                  {currentPresidentMood === 'happy' ? 'Confiante' : currentPresidentMood === 'stressed' ? 'Preocupado' : 'Focado'}
                </PixelBadge>
              </div>
              <p className="font-screen text-xs text-slate-300 mt-0.5 italic truncate">
                &ldquo;{getPresidentReactionText()}&rdquo;
              </p>
            </div>
          </ReactionBanner>
        )}

        {/* STEP 1: Customização do Presidente */}
        {currentStep === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {/* Live Preview Card */}
            <div className="bg-slate-900 border-4 border-yellow-500/80 p-6 flex flex-col items-center text-center shadow-xl">
              <span className="font-pixel text-[9px] text-amber-400 uppercase tracking-wider mb-2">
                CRACHÁ EXECUTIVO DA PRESIDÊNCIA
              </span>

              <div className="p-3 bg-slate-950 border-2 border-slate-700 my-2 shadow-inner">
                <PixelAvatar
                  customization={president}
                  mood={president.mood || 'normal'}
                  size={112}
                />
              </div>

              <h3 className="font-pixel text-sm text-white mt-3 truncate max-w-[240px]">
                {president.name || 'Presidente'}
              </h3>
              <span className="font-screen text-xs text-amber-300 mt-0.5">
                Diretor-Presidente & Fundador
              </span>

              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800 w-full justify-center">
                <span className="font-screen text-[10px] text-slate-400">Testar Expressão:</span>
                <button
                  onClick={() => updatePresidentField('mood', 'normal')}
                  className={`p-1.5 border ${president.mood === 'normal' ? 'bg-sky-600 border-sky-300' : 'bg-slate-800 border-slate-600'}`}
                  title="Neutro / Focado"
                >
                  <Meh size={14} className="text-white" />
                </button>
                <button
                  onClick={() => updatePresidentField('mood', 'happy')}
                  className={`p-1.5 border ${president.mood === 'happy' ? 'bg-emerald-600 border-emerald-300' : 'bg-slate-800 border-slate-600'}`}
                  title="Sorridente / Otimista"
                >
                  <Smile size={14} className="text-white" />
                </button>
                <button
                  onClick={() => updatePresidentField('mood', 'stressed')}
                  className={`p-1.5 border ${president.mood === 'stressed' ? 'bg-rose-600 border-rose-300' : 'bg-slate-800 border-slate-600'}`}
                  title="Estressado / Choque com suor"
                >
                  <Frown size={14} className="text-white" />
                </button>
              </div>
            </div>

            {/* Customizer Controls (2 Columns on MD) */}
            <div className="md:col-span-2 bg-slate-900 border-2 border-slate-700 p-5 flex flex-col gap-4">
              <div>
                <label className="font-pixel text-xs text-sky-400 block mb-2">
                  NOME DO PRESIDENTE:
                </label>
                <input
                  type="text"
                  value={president.name}
                  onChange={(e) => updatePresidentField('name', e.target.value)}
                  placeholder="Ex: Dr. Roberto Albuquerque"
                  className="w-full bg-slate-950 border-2 border-slate-600 px-3 py-2 text-white font-pixel text-xs focus:border-yellow-400 outline-none"
                  maxLength={30}
                />
              </div>

              {/* Tom de Pele */}
              <div>
                <span className="font-pixel text-[10px] text-slate-300 block mb-1.5">
                  TOM DE PELE:
                </span>
                <div className="flex gap-2">
                  {SKIN_TONES.map((tone, idx) => (
                    <ColorPickerButton
                      key={idx}
                      $color={tone.color}
                      $isSelected={president.skinToneIndex === idx}
                      onClick={() => updatePresidentField('skinToneIndex', idx)}
                      title={tone.label}
                    />
                  ))}
                </div>
              </div>

              {/* Estilo de Cabelo */}
              <div>
                <span className="font-pixel text-[10px] text-slate-300 block mb-1.5">
                  ESTILO DE CABELO:
                </span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'short', label: 'Curto' },
                      { id: 'executive', label: 'Executivo' },
                      { id: 'slick', label: 'Penteado' },
                      { id: 'long', label: 'Longo' },
                      { id: 'bald', label: 'Calvo' },
                    ] as const
                  ).map((style) => (
                    <OptionSelectButton
                      key={style.id}
                      $isSelected={president.hairStyle === style.id}
                      onClick={() => updatePresidentField('hairStyle', style.id)}
                    >
                      {style.label}
                    </OptionSelectButton>
                  ))}
                </div>
              </div>

              {/* Cor do Cabelo */}
              <div>
                <span className="font-pixel text-[10px] text-slate-300 block mb-1.5">
                  COR DO CABELO:
                </span>
                <div className="flex gap-2">
                  {HAIR_COLORS.map((hair, idx) => (
                    <ColorPickerButton
                      key={idx}
                      $color={hair.color}
                      $isSelected={president.hairColorIndex === idx}
                      onClick={() => updatePresidentField('hairColorIndex', idx)}
                      title={hair.label}
                    />
                  ))}
                </div>
              </div>

              {/* Barba / Bigode */}
              <div>
                <span className="font-pixel text-[10px] text-slate-300 block mb-1.5">
                  BARBA & BIGODE:
                </span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'none', label: 'Nenhum' },
                      { id: 'mustache', label: 'Bigode' },
                      { id: 'beard', label: 'Barba Cerrada' },
                      { id: 'goatee', label: 'Cavanhaque' },
                    ] as const
                  ).map((beard) => (
                    <OptionSelectButton
                      key={beard.id}
                      $isSelected={president.facialHair === beard.id}
                      onClick={() => updatePresidentField('facialHair', beard.id)}
                    >
                      {beard.label}
                    </OptionSelectButton>
                  ))}
                </div>
              </div>

              {/* Cor do Paletó / Terno */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="font-pixel text-[10px] text-slate-300 block mb-1.5">
                    COR DO TERNO:
                  </span>
                  <div className="flex gap-2">
                    {SUIT_COLORS.map((suit, idx) => (
                      <ColorPickerButton
                        key={idx}
                        $color={suit.color}
                        $isSelected={president.suitColorIndex === idx}
                        onClick={() => updatePresidentField('suitColorIndex', idx)}
                        title={suit.label}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-pixel text-[10px] text-slate-300 block mb-1.5">
                    COR DA GRAVATA:
                  </span>
                  <div className="flex gap-2">
                    {TIE_COLORS.map((tie, idx) => (
                      <ColorPickerButton
                        key={idx}
                        $color={tie.color}
                        $isSelected={president.tieColorIndex === idx}
                        onClick={() => updatePresidentField('tieColorIndex', idx)}
                        title={tie.label}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Óculos */}
              <div>
                <span className="font-pixel text-[10px] text-slate-300 block mb-1.5">
                  ÓCULOS EXECUTIVOS:
                </span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'none', label: 'Sem Óculos' },
                      { id: 'square', label: 'Armação Quadrada' },
                      { id: 'metal', label: 'Armação Metálica' },
                      { id: 'round', label: 'Redondos Vintage' },
                    ] as const
                  ).map((glass) => (
                    <OptionSelectButton
                      key={glass.id}
                      $isSelected={president.glasses === glass.id}
                      onClick={() => updatePresidentField('glasses', glass.id)}
                    >
                      {glass.label}
                    </OptionSelectButton>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Sede & Razão Social */}
        {currentStep === 2 && (
          <div className="flex flex-col gap-5">
            <div className="bg-slate-900 border-2 border-slate-700 p-4">
              <label className="font-pixel text-xs text-sky-400 block mb-2">
                RAZÃO SOCIAL / NOME DA EMPRESA:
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                            <span className="text-slate-400">Capacidade Inicial:</span>
                            <span className="text-sky-300 font-bold">
                              {office.baseDesks} Mesas
                            </span>
                          </div>
                          {office.isExpandable && (
                            <div className="flex justify-between">
                              <span className="text-slate-400">Teto c/ Reformas:</span>
                              <span className="text-emerald-300 font-bold">
                                Até {office.maxDesks} Mesas
                              </span>
                            </div>
                          )}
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

                        <div className="mt-2">
                          {office.isExpandable ? (
                            <div className="text-[10px] font-pixel text-emerald-400 bg-emerald-950/60 p-1.5 border border-emerald-800/80">
                              🚀 EXPANSÍVEL ATÉ {office.maxDesks} MESAS (BASE: {office.baseDesks})
                            </div>
                          ) : (
                            <div className="text-[10px] font-pixel text-rose-400 bg-rose-950/60 p-1.5 border border-rose-800/80">
                              ❌ NÃO EXPANSÍVEL (CAPACIDADE FIXA: {office.baseDesks} MESAS)
                            </div>
                          )}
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

        {/* STEP 3: Produtos & Canal */}
        {currentStep === 3 && (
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

        {/* STEP 4: Mobília & Infraestrutura */}
        {currentStep === 4 && (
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
                    Capacidade inaugural ({selectedOffice.name}): até {selectedOffice.baseDesks} mesas {selectedOffice.isExpandable ? `(expansível até ${selectedOffice.maxDesks} via reformas)` : ''}.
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
                    onClick={() => setDesksToBuy(Math.min(selectedOffice.baseDesks, desksToBuy + 1))}
                    disabled={desksToBuy >= selectedOffice.baseDesks}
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

        {/* STEP 5: Recrutamento Inicial */}
        {currentStep === 5 && (
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="font-pixel text-xs text-white mb-1 flex items-center gap-2">
                <Briefcase size={16} className="text-amber-400" />
                RECRUTAMENTO DA EQUIPE INICIAL CLT:
              </h3>
              <p className="font-screen text-xs text-slate-400">
                Você comprou <strong>{desksToBuy} mesa(s)</strong>. Selecione até {desksToBuy} colaborador(es) para começar as operações.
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
          </div>
        )}

        {/* STEP 6: Resumo e Inauguração */}
        {currentStep === 6 && (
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
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Presidente / Fundador:</span>
                    <span className="text-amber-300 font-bold flex items-center gap-1.5">
                      <User size={12} /> {president.name}
                    </span>
                  </div>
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
          {currentStep < 6 ? (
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

      {/* Modal de Alerta com Efeito Shake para Capacidade de Mesas Insuficiente */}
      <InsufficientDesksModal
        isOpen={isInsufficientDesksModalOpen}
        desksCount={desksToBuy}
        presidentCustomization={president}
        onClose={handleCloseInsufficientModal}
      />
    </WizardContainer>
  );
};
