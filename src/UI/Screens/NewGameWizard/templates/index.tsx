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
import { PixelTooltip } from '@/UI/Components/atom/PixelTooltip';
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
} from '../hooks/useNewGameWizard';
import { formatCurrency, getRoleTitle } from '@/Shared/Utils/formatters';
import {
  COMPUTER_PRESETS,
  CUSTOM_DESKTOP_TIERS,
  OS_OPTIONS,
  RAM_UPGRADE_OPTIONS,
} from '@/Shared/Constants/hardwareCatalog';
import { EXPERIENCE_LABELS } from '@/Shared/Constants/candidatePool';
import { DIFFICULTY_OPTIONS } from '@/Shared/Constants/difficultyCatalog';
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
  Smile,
  Frown,
  Meh,
  Laptop,
  Cpu,
  Filter,
  RotateCcw,
  Landmark,
  Layers,
  Copy,
} from 'lucide-react';

export const NewGameWizardTemplate: React.FC = () => {
  const {
    currentStep,
    president,
    updatePresidentField,
    currentPresidentMood,
    selectedDifficultyId,
    setSelectedDifficultyId,
    selectedDifficulty,
    companyName,
    setCompanyName,
    selectedOffice,
    setSelectedOffice,
    selectedProductIds,
    handleToggleProduct,
    salesChannel,
    setSalesChannel,
    desksToBuy,
    handleSetDesksToBuy,
    activeDeskIndex,
    setActiveDeskIndex,
    deskConfigs,
    activeDeskConfig,
    handleSelectPresetForActiveDesk,
    handleApplyCustomToActiveDesk,
    handleApplyActiveConfigToAll,
    isCustomHardware,
    setIsCustomHardware,
    customDeviceType,
    setCustomDeviceType,
    customTierId,
    setCustomTierId,
    customOs,
    setCustomOs,
    customRamGb,
    setCustomRamGb,
    deskFurnitureCost,
    selectedCandidateIds,
    handleToggleCandidate,
    candidateRoleFilter,
    setCandidateRoleFilter,
    candidateExpFilter,
    setCandidateExpFilter,
    candidateDeptFilter,
    setCandidateDeptFilter,
    filteredCandidates,
    isInsufficientDesksModalOpen,
    handleCloseInsufficientModal,
    depositCost,
    desksCost,
    remainingCash,
    startingLoan,
    handleNextStep,
    handlePrevStep,
    handleCancel,
    handleGrandOpening,
  } = useNewGameWizard();

  const stepsList = [
    'Criar Presidente',
    'Dificuldade',
    'Sede & Imóvel',
    'Produtos & Canal',
    'Mobília & PCs',
    'Equipe CLT',
    'Inauguração',
  ];

  const getPresidentReactionText = () => {
    switch (currentStep) {
      case 2:
        if (selectedDifficultyId === 'musk_must_die') {
          return 'Musk Must Die?! O banco vai nos esfolar e o governo vai reter 18% de tudo... Haja estômago!';
        }
        if (selectedDifficultyId === 'dificil') {
          return 'Juros altos e impostos pesados de 12%. Vamos ter que operar com controle contábil cirúrgico!';
        }
        return 'Crédito acessível de R$ 100.000 e imposto de 6%. Cenário perfeito para prosperar!';
      case 3:
        if (selectedOffice.id === 'office-paulista') {
          return 'Andar na Paulista! Vista executiva digna de um império bilionário!';
        }
        if (selectedOffice.id === 'office-garagem') {
          return 'Garagem suburbana? Bem... Toda grande startup começou numa garagem humilde!';
        }
        return 'Conjunto comercial no Centro. Ótimo equilíbrio entre custos fixos e mobilidade!';
      case 4:
        return 'Catálogo definido e canal estratégico alinhado para gerar receita imediata!';
      case 5:
        if (remainingCash < startingLoan * 0.35) {
          return 'Cuidado com os gastos de hardware... Cada máquina consome nossa reserva de giro do empréstimo!';
        }
        return 'Estações de trabalho configuradas individualmente nos rigorosos padrões da CLT.';
      case 6:
        if (selectedCandidateIds.length === desksToBuy) {
          return 'Equipe completa e alocada! Nenhuma mesa ociosa no expediente.';
        }
        return `Ainda temos ${desksToBuy - selectedCandidateIds.length} mesa(s) livre(s) para novas contratações.`;
      case 7:
        return 'Tudo pronto para o grande momento! Vamos cortar a faixa e iniciar o expediente!';
      default:
        return 'Pronto para liderar a empresa na selva tributária corporativa!';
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
              Personalize seu personagem, defina o desafio econômico e estruture sua corporação.
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <PixelBadge bg="#1e293b">PASSO {currentStep} DE 7</PixelBadge>
        </div>
      </WizardHeader>

      {/* Progress Bar (7 Steps) */}
      <StepProgressBar>
        {stepsList.map((stepName, idx) => {
          const stepNum = idx + 1;
          const isCompleted = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;
          return (
            <StepBadge
              key={stepName}
              $isDone={isCompleted}
              $isActive={isCurrent}
            >
              <div className="step-num">{stepNum}</div>
              <span className="truncate">{stepName}</span>
            </StepBadge>
          );
        })}
      </StepProgressBar>

      {/* Reatividade do Avatar do Presidente */}
      <ReactionBanner>
        <PixelAvatar
          customization={president}
          size={56}
          mood={currentPresidentMood}
        />
        <div className="reaction-dialog">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-pixel text-[10px] text-yellow-400">
              {president.name || 'Presidente'}:
            </span>
            <span className="font-retro text-xs text-slate-400">
              {currentPresidentMood === 'happy' && <Smile size={14} className="inline text-emerald-400 mr-1" />}
              {currentPresidentMood === 'stressed' && <Frown size={14} className="inline text-rose-400 mr-1" />}
              {currentPresidentMood === 'normal' && <Meh size={14} className="inline text-sky-400 mr-1" />}
              Status: {currentPresidentMood === 'happy' ? 'Otimista' : currentPresidentMood === 'stressed' ? 'Preocupado' : 'Focado'}
            </span>
          </div>
          <p className="font-screen text-xs text-slate-200">
            "{getPresidentReactionText()}"
          </p>
        </div>
      </ReactionBanner>

      {/* Wizard Body */}
      <WizardBody>
        {/* STEP 1: Criar Personagem (Presidente) */}
        {currentStep === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Visualizador do Presidente */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 bg-slate-900 border-2 border-slate-700">
              <span className="font-pixel text-[10px] text-slate-400 mb-4 tracking-wider">
                RETRATO DO PRESIDENTE
              </span>
              <div className="p-4 bg-slate-950 border-4 border-yellow-500 shadow-2xl mb-4 relative">
                <PixelAvatar
                  customization={president}
                  size={128}
                  mood={president.mood || 'normal'}
                />
              </div>
              <h3 className="font-pixel text-sm text-yellow-400 text-center mb-1">
                {president.name || 'Sem Nome'}
              </h3>
              <span className="font-screen text-xs text-slate-400 text-center">
                Diretor-Presidente / Fundador
              </span>
            </div>

            {/* Customizador de Atributos */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              {/* Nome do Presidente */}
              <div className="bg-slate-900 border border-slate-700 p-4">
                <label className="font-pixel text-xs text-white block mb-2">
                  NOME COMPLETO DO PRESIDENTE:
                </label>
                <input
                  type="text"
                  value={president.name}
                  onChange={(e) => updatePresidentField('name', e.target.value)}
                  placeholder="Ex: Dr. Roberto Albuquerque"
                  className="w-full bg-slate-950 border-2 border-slate-600 text-white font-mono text-sm p-2 outline-none focus:border-yellow-400"
                />
              </div>

              {/* Seletor de Cabelo & Estilo */}
              <div className="bg-slate-900 border border-slate-700 p-4">
                <span className="font-pixel text-xs text-white block mb-2">ESTILO DO CABELO:</span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { id: 'executive', label: 'Executivo' },
                    { id: 'short', label: 'Curto' },
                    { id: 'slick', label: 'Penteado' },
                    { id: 'long', label: 'Longo' },
                    { id: 'bald', label: 'Calvo' },
                  ].map((style) => (
                    <OptionSelectButton
                      key={style.id}
                      type="button"
                      $isSelected={president.hairStyle === style.id}
                      onClick={() => updatePresidentField('hairStyle', style.id as any)}
                    >
                      {style.label}
                    </OptionSelectButton>
                  ))}
                </div>
              </div>

              {/* Seletor de Barba / Bigode */}
              <div className="bg-slate-900 border border-slate-700 p-4">
                <span className="font-pixel text-xs text-white block mb-2">BARBA & BIGODE:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'none', label: 'Barba Feita' },
                    { id: 'mustache', label: 'Bigode' },
                    { id: 'beard', label: 'Barba Cheia' },
                    { id: 'goatee', label: 'Cavanhaque' },
                  ].map((facial) => (
                    <OptionSelectButton
                      key={facial.id}
                      type="button"
                      $isSelected={president.facialHair === facial.id}
                      onClick={() => updatePresidentField('facialHair', facial.id as any)}
                    >
                      {facial.label}
                    </OptionSelectButton>
                  ))}
                </div>
              </div>

              {/* Paletas de Cor: Tom de Pele, Cabelo, Terno e Gravata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Tom de Pele */}
                <div className="bg-slate-900 border border-slate-700 p-4">
                  <span className="font-pixel text-[10px] text-white block mb-2">TOM DE PELE:</span>
                  <div className="flex gap-2">
                    {SKIN_TONES.map((item, idx) => (
                      <ColorPickerButton
                        key={item.color}
                        type="button"
                        $color={item.color}
                        $isSelected={president.skinToneIndex === idx}
                        onClick={() => updatePresidentField('skinToneIndex', idx)}
                      />
                    ))}
                  </div>
                </div>

                {/* Cor do Cabelo */}
                <div className="bg-slate-900 border border-slate-700 p-4">
                  <span className="font-pixel text-[10px] text-white block mb-2">COR DO CABELO:</span>
                  <div className="flex gap-2">
                    {HAIR_COLORS.map((item, idx) => (
                      <ColorPickerButton
                        key={item.color}
                        type="button"
                        $color={item.color}
                        $isSelected={president.hairColorIndex === idx}
                        onClick={() => updatePresidentField('hairColorIndex', idx)}
                      />
                    ))}
                  </div>
                </div>

                {/* Cor do Terno */}
                <div className="bg-slate-900 border border-slate-700 p-4">
                  <span className="font-pixel text-[10px] text-white block mb-2">COR DO TERNO:</span>
                  <div className="flex gap-2">
                    {SUIT_COLORS.map((item, idx) => (
                      <ColorPickerButton
                        key={item.color}
                        type="button"
                        $color={item.color}
                        $isSelected={president.suitColorIndex === idx}
                        onClick={() => updatePresidentField('suitColorIndex', idx)}
                      />
                    ))}
                  </div>
                </div>

                {/* Cor da Gravata */}
                <div className="bg-slate-900 border border-slate-700 p-4">
                  <span className="font-pixel text-[10px] text-white block mb-2">COR DA GRAVATA:</span>
                  <div className="flex gap-2">
                    {TIE_COLORS.map((item, idx) => (
                      <ColorPickerButton
                        key={item.color}
                        type="button"
                        $color={item.color}
                        $isSelected={president.tieColorIndex === idx}
                        onClick={() => updatePresidentField('tieColorIndex', idx)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Seletor de Óculos & Acessórios */}
              <div className="bg-slate-900 border border-slate-700 p-4">
                <span className="font-pixel text-xs text-white block mb-2">ÓCULOS & ACESSÓRIOS:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'none', label: 'Sem Óculos' },
                    { id: 'square', label: 'Armação Preta' },
                    { id: 'metal', label: 'Armação Metal' },
                    { id: 'round', label: 'Redondo Retrô' },
                  ].map((item) => (
                    <OptionSelectButton
                      key={item.id}
                      type="button"
                      $isSelected={president.glasses === item.id}
                      onClick={() => updatePresidentField('glasses', item.id as any)}
                    >
                      {item.label}
                    </OptionSelectButton>
                  ))}
                </div>
              </div>

              {/* Humor Inicial */}
              <div className="bg-slate-900 border border-slate-700 p-4">
                <span className="font-pixel text-xs text-white block mb-2">HUMOR / POSTURA INAUGURAL:</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'normal', label: 'Focado / Neutro' },
                    { id: 'happy', label: 'Otimista / Confiante' },
                    { id: 'stressed', label: 'Tenso / Workaholic' },
                  ].map((m) => (
                    <OptionSelectButton
                      key={m.id}
                      type="button"
                      $isSelected={(president.mood || 'normal') === m.id}
                      onClick={() => updatePresidentField('mood', m.id as any)}
                    >
                      {m.label}
                    </OptionSelectButton>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Níveis de Dificuldade & Linha de Crédito */}
        {currentStep === 2 && (
          <div className="flex flex-col gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Landmark size={18} className="text-amber-400" />
                <h3 className="font-pixel text-xs text-white">
                  ESCOLHA O NÍVEL DE DIFICULDADE & LINHA DE CRÉDITO BANCÁRIA:
                </h3>
                <PixelTooltip
                  title="O que muda com a Dificuldade?"
                  content="A dificuldade define o valor do empréstimo bancário inicial que a empresa receberá, os juros da dívida e a alíquota de impostos que a Receita cobrará diariamente sobre todo o faturamento da empresa."
                />
              </div>
              <p className="font-screen text-xs text-slate-400">
                Cada nível altera drasticamente a pressão financeira inicial e a fiscalização governamental.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DIFFICULTY_OPTIONS.map((diff) => {
                const isSelected = selectedDifficultyId === diff.id;
                return (
                  <SelectionCard
                    key={diff.id}
                    $isSelected={isSelected}
                    onClick={() => setSelectedDifficultyId(diff.id)}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1 mb-2">
                        <h4 className="font-pixel text-xs text-white leading-tight">{diff.title}</h4>
                        {isSelected && <Check size={16} className="text-sky-400 shrink-0" />}
                      </div>

                      <div className="mb-2">
                        <PixelBadge bg={diff.color}>{diff.badge}</PixelBadge>
                      </div>

                      <p className="font-screen text-xs text-slate-300 mb-3 min-h-[36px]">
                        {diff.subtitle}
                      </p>

                      {/* Métricas Financeiras Chave */}
                      <div className="bg-slate-950/90 border border-slate-800 p-3 space-y-2 font-mono text-xs mb-3">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 flex items-center gap-1">
                            Empréstimo Inicial:
                            <PixelTooltip
                              title="Empréstimo Bancário Inicial"
                              content="Valor em dinheiro que entrará imediatamente no caixa da sua empresa no dia 1 para arcar com caução de aluguel, mobília e salários."
                            />
                          </span>
                          <span className="text-emerald-400 font-bold font-pixel text-[11px]">
                            {formatCurrency(diff.startingLoan)}
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 flex items-center gap-1">
                            Impostos do Governo:
                            <PixelTooltip
                              title="Tributação s/ Faturamento"
                              content="Porcentagem recolhida diariamente pela Fazenda Pública sobre todo faturamento bruto de vendas e serviços que sua empresa emitir."
                            />
                          </span>
                          <span className="text-rose-400 font-bold">
                            {(diff.taxRate * 100).toFixed(0)}% s/ faturamento
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 flex items-center gap-1">
                            Juros do Banco:
                            <PixelTooltip
                              title="Juros Mensais da Dívida"
                              content="Taxa de juros comercial calculada sobre a dívida do empréstimo bancário parcelado em 36 meses."
                            />
                          </span>
                          <span className="text-amber-300">
                            {(diff.monthlyInterestRate * 100).toFixed(1)}% ao mês
                          </span>
                        </div>

                        <div className="flex justify-between items-center pt-1.5 border-t border-slate-800 text-[10px]">
                          <span className="text-slate-500">Parcela Mensal:</span>
                          <span className="text-slate-300">
                            {diff.installments}x de {formatCurrency(diff.monthlyInstallment)}
                          </span>
                        </div>
                      </div>

                      {/* Vantagens e Alertas */}
                      <div className="space-y-1.5 font-screen text-[11px]">
                        {diff.perks.map((perk, i) => (
                          <div key={i} className="text-emerald-300 flex items-start gap-1">
                            <span>✓</span>
                            <span>{perk}</span>
                          </div>
                        ))}
                        {diff.warnings.map((warn, i) => (
                          <div key={i} className="text-rose-400 flex items-start gap-1">
                            <span>⚠️</span>
                            <span>{warn}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-2 flex justify-end">
                      <PixelBadge bg={isSelected ? diff.color : '#334155'}>
                        {isSelected ? 'DIFICULDADE ATIVA' : 'SELECIONAR'}
                      </PixelBadge>
                    </div>
                  </SelectionCard>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Sede Corporativa & Razão Social */}
        {currentStep === 3 && (
          <div className="flex flex-col gap-6">
            {/* Input de Razão Social */}
            <div className="bg-slate-900 border-2 border-slate-700 p-4">
              <label className="font-pixel text-xs text-white block mb-2 flex items-center gap-2">
                <Building size={16} className="text-sky-400" />
                RAZÃO SOCIAL DA NOVA EMPRESA:
                <PixelTooltip
                  title="Razão Social"
                  content="Nome oficial de registro da sua pessoa jurídica nos órgãos reguladores e na Junta Comercial."
                />
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ex: Minha Empresa S/A"
                className="w-full bg-slate-950 border-2 border-slate-600 text-white font-mono text-sm p-2 outline-none focus:border-sky-400"
              />
            </div>

            {/* Catálogo de Imóveis Corporativos */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Building size={16} className="text-sky-400" />
                <h3 className="font-pixel text-xs text-white">
                  ESCOLHA A SEDE CORPORATIVA INAUGURAL:
                </h3>
                <PixelTooltip
                  title="Depósito Caução & Aluguel"
                  content="Ao alugar um imóvel comercial, você deve pagar o caução inicial (deduzido do seu empréstimo) e o aluguel mensal que vence no dia 01 de cada mês."
                />
              </div>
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

                        <div className="bg-slate-950/80 p-2.5 border border-slate-800 space-y-1.5 font-screen text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Aluguel Mensal:</span>
                            <span className="text-sky-300 font-bold">{formatCurrency(office.monthlyRent)}/mês</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Condomínio:</span>
                            <span className="text-slate-300">{formatCurrency(office.condoFee)}/mês</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Caução Inicial:</span>
                            <span className="text-rose-400">{formatCurrency(office.initialDeposit)}</span>
                          </div>
                          <div className="flex justify-between pt-1 border-t border-slate-800">
                            <span className="text-slate-400">Capacidade Inicial:</span>
                            <span className="text-yellow-400 font-pixel text-[10px]">
                              {office.baseDesks} mesas {office.isExpandable ? `(até ${office.maxDesks})` : ''}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3">
                          <span className="font-pixel text-[9px] text-slate-400 block mb-1">Diferenciais:</span>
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

        {/* STEP 4: Produtos & Canal */}
        {currentStep === 4 && (
          <div className="flex flex-col gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Package size={16} className="text-amber-400" />
                <h3 className="font-pixel text-xs text-white">
                  SELECIONE OS PRODUTOS INICIAIS DO CATÁLOGO:
                </h3>
                <PixelTooltip
                  title="Catálogo & Margem"
                  content="Cada produto exige matéria-prima para ser fabricado e tem um custo de fabricação. A margem bruta é o lucro líquido por cada unidade comercializada."
                />
              </div>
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
                      Venda automatizada pela internet. Menores custos fixos, com foco em tráfego digital e logística rápida.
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
                      Ponto comercial com balcão de vendas presencial. Maior conexão com clientes locais e empresas parceiras.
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

        {/* STEP 5: Mobília & Configuração Individual de Máquinas */}
        {currentStep === 5 && (
          <div className="flex flex-col gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Monitor size={16} className="text-sky-400" />
                <h3 className="font-pixel text-xs text-white">
                  COMPRA DE ESTAÇÕES DE TRABALHO & CONFIGURAÇÃO INDIVIDUAL DE COMPUTADORES:
                </h3>
                <PixelTooltip
                  title="Configuração Individual de Mesas"
                  content="Pela CLT, cada colaborador contratado necessita de uma mesa física e um computador. Você pode configurar cada mesa individualmente com PCs econômicos, notebooks executivos ou workstations de alto desempenho!"
                />
              </div>
              <p className="font-screen text-xs text-slate-400 mb-4">
                Selecione a quantidade de mesas e configure individualmente a máquina de cada estação.
              </p>

              {/* Quantidade de Mesas Instaladas */}
              <div className="bg-slate-900 border-2 border-slate-700 p-5 flex flex-col md:flex-row items-center justify-between gap-6 mb-4">
                <div>
                  <h4 className="font-pixel text-sm text-white mb-1">
                    Quantas mesas deseja instalar agora?
                  </h4>
                  <p className="font-screen text-xs text-slate-400">
                    Capacidade inaugural ({selectedOffice.name}): até {selectedOffice.baseDesks} mesas {selectedOffice.isExpandable ? `(expansível até ${selectedOffice.maxDesks} via reformas)` : ''}.
                  </p>
                  <p className="font-screen text-xs text-amber-300 mt-1">
                    Investimento Total em Mobília & PCs: {formatCurrency(desksCost)} (Média: {formatCurrency(Math.round(desksCost / Math.max(1, desksToBuy)))} / estação)
                  </p>
                </div>

                <div className="flex items-center gap-4 bg-slate-950 border-2 border-slate-600 p-2">
                  <button
                    onClick={() => handleSetDesksToBuy(desksToBuy - 1)}
                    disabled={desksToBuy <= 1}
                    className="w-10 h-10 bg-slate-800 text-white font-pixel text-lg hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-pixel text-lg text-yellow-400 w-12 text-center">
                    {desksToBuy}
                  </span>
                  <button
                    onClick={() => handleSetDesksToBuy(Math.min(selectedOffice.baseDesks, desksToBuy + 1))}
                    disabled={desksToBuy >= selectedOffice.baseDesks}
                    className="w-10 h-10 bg-slate-800 text-white font-pixel text-lg hover:bg-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Seletor Individual de Mesas (Mesa 1, Mesa 2, ...) */}
              <div className="bg-slate-900 border-2 border-sky-900/70 p-4 mb-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2 mb-3">
                  <span className="font-pixel text-xs text-sky-300 flex items-center gap-1.5">
                    <Layers size={14} /> ESCOLHA A MESA PARA CONFIGURAR:
                  </span>
                  <button
                    type="button"
                    onClick={handleApplyActiveConfigToAll}
                    className="font-screen text-xs text-amber-300 hover:text-amber-200 flex items-center gap-1.5 bg-slate-950 border border-amber-800 px-2.5 py-1 cursor-pointer"
                  >
                    <Copy size={12} /> Copiar máquina da Mesa {activeDeskIndex + 1} para todas as {desksToBuy} mesas
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {deskConfigs.slice(0, desksToBuy).map((cfg, idx) => {
                    const isDeskActive = idx === activeDeskIndex;
                    const deskTotal = deskFurnitureCost + cfg.totalCost;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveDeskIndex(idx)}
                        className={`p-2.5 text-left border-2 transition cursor-pointer ${
                          isDeskActive
                            ? 'bg-sky-950 border-sky-400 shadow-md ring-1 ring-sky-400'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-pixel text-[10px] text-white">
                            Mesa {(idx + 1).toString().padStart(2, '0')}
                          </span>
                          <span className="text-xs">
                            {cfg.deviceType === 'notebook' ? '💻' : '🖥️'}
                          </span>
                        </div>
                        <div className="font-screen text-[10px] text-slate-300 truncate">
                          {cfg.modelName}
                        </div>
                        <div className="font-mono text-[9px] text-amber-300 font-bold mt-1">
                          {formatCurrency(deskTotal)}
                        </div>
                        <div className="mt-1">
                          <PixelBadge bg={cfg.os === 'Linux' ? '#065f46' : cfg.os === 'Windows' ? '#1e3a8a' : '#9d174d'}>
                            {cfg.os}
                          </PixelBadge>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Modo de Escolha de Hardware para a Mesa Ativa */}
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-pixel text-xs text-white">
                    CONFIGURANDO MESA {(activeDeskIndex + 1).toString().padStart(2, '0')}:
                  </span>
                  <PixelBadge bg="#0284c7">{activeDeskConfig.modelName}</PixelBadge>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsCustomHardware(false)}
                    className={`px-3 py-1.5 font-pixel text-[10px] border-2 transition cursor-pointer ${
                      !isCustomHardware
                        ? 'bg-sky-600 border-sky-300 text-white shadow-md'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Laptop size={12} className="inline mr-1.5" />
                    1. Catálogo de Modelos Prontos
                  </button>
                  <button
                    onClick={() => setIsCustomHardware(true)}
                    className={`px-3 py-1.5 font-pixel text-[10px] border-2 transition cursor-pointer ${
                      isCustomHardware
                        ? 'bg-sky-600 border-sky-300 text-white shadow-md'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Cpu size={12} className="inline mr-1.5" />
                    2. Montar Máquina Personalizada
                  </button>
                </div>
              </div>

              {/* Modo 1: Presets com Preços Reais */}
              {!isCustomHardware ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {COMPUTER_PRESETS.map((preset) => {
                    const isSelected = activeDeskConfig.modelName === preset.modelName && activeDeskConfig.os === preset.os;
                    const stationCost = deskFurnitureCost + preset.totalCost;
                    return (
                      <SelectionCard
                        key={preset.id}
                        $isSelected={isSelected}
                        onClick={() => handleSelectPresetForActiveDesk(preset.id)}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-1 mb-1.5">
                            <h5 className="font-pixel text-xs text-white">{preset.modelName}</h5>
                            {isSelected && <Check size={16} className="text-sky-400 shrink-0" />}
                          </div>

                          <div className="flex flex-wrap gap-1 mb-2">
                            <PixelBadge bg={preset.deviceType === 'notebook' ? '#7c3aed' : '#0284c7'}>
                              {preset.deviceType === 'notebook' ? '💻 NOTEBOOK' : '🖥️ DESKTOP'}
                            </PixelBadge>
                            <PixelBadge bg={preset.os === 'Linux' ? '#065f46' : preset.os === 'Windows' ? '#1e3a8a' : '#9d174d'}>
                              {preset.os} {preset.osCost > 0 ? `(+R$ ${preset.osCost})` : '(SO Grátis)'}
                            </PixelBadge>
                          </div>

                          <p className="font-screen text-[11px] text-slate-300 mb-2 min-h-[32px]">
                            {preset.description}
                          </p>

                          <div className="bg-slate-950/80 p-2 border border-slate-800 font-mono text-[10px] space-y-1 text-slate-300">
                            <div className="flex justify-between">
                              <span className="text-slate-400">Processador:</span>
                              <span className="text-white truncate max-w-[130px]">{preset.cpu}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Memória / Armaz.:</span>
                              <span className="text-sky-300">{preset.ramGb}GB RAM • {preset.storage}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Hardware + Licença:</span>
                              <span className="text-slate-200">{formatCurrency(preset.totalCost)}</span>
                            </div>
                            <div className="flex justify-between pt-1 border-t border-slate-800 text-amber-300 font-bold">
                              <span>Mesa + Computador:</span>
                              <span>{formatCurrency(stationCost)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 pt-2 flex justify-end">
                          <PixelBadge bg={isSelected ? '#0284c7' : '#334155'}>
                            {isSelected ? 'INSTALADO NESTA MESA' : 'SELECIONAR'}
                          </PixelBadge>
                        </div>
                      </SelectionCard>
                    );
                  })}
                </div>
              ) : (
                /* Modo 2: Customizar Hardware & SO para a Mesa Ativa */
                <div className="bg-slate-900 border-2 border-slate-700 p-5 space-y-4">
                  <div className="border-b border-slate-800 pb-2 flex items-center justify-between">
                    <div>
                      <h5 className="font-pixel text-xs text-sky-400 flex items-center gap-2">
                        <Cpu size={14} /> ESPECIFICAÇÕES DA MESA {(activeDeskIndex + 1).toString().padStart(2, '0')}
                      </h5>
                      <p className="font-screen text-xs text-slate-400 mt-0.5">
                        Escolha componentes reais de mercado. A equipe reagirá ao desempenho do equipamento!
                      </p>
                    </div>
                    <PixelButton size="sm" variant="success" onClick={handleApplyCustomToActiveDesk}>
                      Salvar nesta Mesa
                    </PixelButton>
                  </div>

                  {/* Formato do Equipamento */}
                  <div>
                    <span className="font-pixel text-[10px] text-slate-300 block mb-1.5">FORMATO:</span>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setCustomDeviceType('desktop')}
                        className={`px-3 py-2 font-pixel text-[10px] border cursor-pointer ${
                          customDeviceType === 'desktop'
                            ? 'bg-sky-700 border-sky-300 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        🖥️ PC Desktop Corporativo
                      </button>
                      <button
                        onClick={() => setCustomDeviceType('notebook')}
                        className={`px-3 py-2 font-pixel text-[10px] border cursor-pointer ${
                          customDeviceType === 'notebook'
                            ? 'bg-sky-700 border-sky-300 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        💻 Notebook Portátil (+R$ 300)
                      </button>
                    </div>
                  </div>

                  {/* Processador & Tiers */}
                  <div>
                    <span className="font-pixel text-[10px] text-slate-300 block mb-1.5">
                      PROCESSADOR & PLACA:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      {CUSTOM_DESKTOP_TIERS.map((tier) => (
                        <div
                          key={tier.id}
                          onClick={() => setCustomTierId(tier.id)}
                          className={`p-2.5 border cursor-pointer transition ${
                            customTierId === tier.id
                              ? 'bg-sky-950/80 border-sky-400 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-pixel text-[10px] text-white">{tier.name}</span>
                            {customTierId === tier.id && <Check size={14} className="text-sky-400" />}
                          </div>
                          <span className="font-mono text-xs text-amber-300 font-bold block mb-1">
                            {formatCurrency(tier.hardwareCost)}
                          </span>
                          <p className="font-screen text-[10px] text-slate-400">{tier.cpu}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sistema Operacional */}
                  <div>
                    <span className="font-pixel text-[10px] text-slate-300 block mb-1.5 flex items-center gap-1.5">
                      SISTEMA OPERACIONAL (SO):
                      <PixelTooltip
                        title="Sistemas Operacionais"
                        content="Linux é gratuito e reduz custos. O Windows 11 Pro é o padrão que evita reclamações. O macOS traz prestígio extremo mas tem licença elevada."
                      />
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {OS_OPTIONS.map((osOption) => (
                        <div
                          key={osOption.id}
                          onClick={() => setCustomOs(osOption.id)}
                          className={`p-2.5 border cursor-pointer transition ${
                            customOs === osOption.id
                              ? 'bg-sky-950/80 border-sky-400 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-pixel text-[10px] text-white">{osOption.name}</span>
                            {customOs === osOption.id && <Check size={14} className="text-sky-400" />}
                          </div>
                          <PixelBadge bg={osOption.licenseCost === 0 ? '#059669' : '#1e3a8a'}>
                            {osOption.badge}
                          </PixelBadge>
                          <p className="font-screen text-[10px] text-slate-400 mt-1.5">{osOption.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Memória RAM */}
                  <div>
                    <span className="font-pixel text-[10px] text-slate-300 block mb-1.5">MEMÓRIA RAM:</span>
                    <div className="flex flex-wrap gap-2">
                      {RAM_UPGRADE_OPTIONS.map((ram) => (
                        <button
                          key={ram.ramGb}
                          onClick={() => setCustomRamGb(ram.ramGb)}
                          className={`px-3 py-1.5 font-pixel text-[9px] border cursor-pointer ${
                            customRamGb === ram.ramGb
                              ? 'bg-sky-600 border-sky-300 text-white'
                              : 'bg-slate-950 border-slate-700 text-slate-400'
                          }`}
                        >
                          {ram.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Resumo Financeiro da Mobília com Base na Dificuldade */}
            <div className="bg-slate-900/90 border-2 border-slate-700 p-4">
              <h4 className="font-pixel text-xs text-white mb-3 flex items-center gap-2">
                <DollarSign size={14} className="text-emerald-400" />
                IMPACTO NO EMPRÉSTIMO ({formatCurrency(startingLoan)} - {selectedDifficulty.title}):
              </h4>
              <div className="space-y-2 font-screen text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Empréstimo Bancário Contratado:</span>
                  <span className="text-emerald-400 font-bold">+{formatCurrency(startingLoan)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Caução do Imóvel ({selectedOffice.name}):</span>
                  <span className="text-rose-400">-{formatCurrency(depositCost)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Compra de {desksToBuy} Mesas e Computadores Individuais:</span>
                  <span className="text-rose-400">-{formatCurrency(desksCost)}</span>
                </div>
                <div className="pt-2 border-t border-slate-700 flex justify-between font-pixel text-xs">
                  <span className="text-white">Saldo Restante em Caixa para Giro:</span>
                  <span className={`font-bold ${remainingCash >= 0 ? 'text-yellow-400' : 'text-rose-500'}`}>
                    {formatCurrency(remainingCash)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: Recrutamento Inicial CLT */}
        {currentStep === 6 && (
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex flex-wrap justify-between items-center gap-2 mb-1">
                <h3 className="font-pixel text-xs text-white flex items-center gap-2">
                  <Briefcase size={16} className="text-amber-400" />
                  RECRUTAMENTO DA EQUIPE INICIAL CLT:
                </h3>
                <span className="font-pixel text-[10px] text-sky-400 bg-sky-950/80 px-2 py-1 border border-sky-800">
                  {selectedCandidateIds.length} / {desksToBuy} VAGAS PREENCHIDAS
                </span>
              </div>
              <p className="font-screen text-xs text-slate-400">
                Você adquiriu <strong>{desksToBuy} mesa(s) de trabalho</strong>. Selecione até {desksToBuy} colaboradores CLT para operar as estações. Profissionais experientes produzem com maestria mas possuem diárias salariais mais altas!
              </p>
            </div>

            {/* Filtros por Cargo, Experiência e Departamento */}
            <div className="bg-slate-900 border-2 border-slate-700 p-3 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="font-pixel text-[10px] text-sky-400 flex items-center gap-1.5">
                  <Filter size={12} /> FILTRAR BANCO DE TALENTOS ({filteredCandidates.length} candidatos disponíveis)
                </span>
                {(candidateRoleFilter !== 'all' || candidateExpFilter !== 'all' || candidateDeptFilter !== 'all') && (
                  <button
                    onClick={() => {
                      setCandidateRoleFilter('all');
                      setCandidateExpFilter('all');
                      setCandidateDeptFilter('all');
                    }}
                    className="font-screen text-[10px] text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw size={10} /> Limpar Filtros
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Filtro de Cargo */}
                <div>
                  <label className="font-pixel text-[9px] text-slate-400 block mb-1">CARGO / FUNÇÃO:</label>
                  <select
                    value={candidateRoleFilter}
                    onChange={(e) => setCandidateRoleFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono text-white p-1.5 outline-none focus:border-sky-400"
                  >
                    <option value="all">Todos os Cargos</option>
                    <option value="estagiario">Estagiário</option>
                    <option value="auxiliar">Auxiliar Operacional</option>
                    <option value="assistente">Assistente</option>
                    <option value="analista">Analista Pleno</option>
                    <option value="coordenador">Coordenador</option>
                    <option value="supervisor">Supervisor</option>
                    <option value="gerente">Gerente Geral</option>
                    <option value="diretor">Diretor Executivo</option>
                  </select>
                </div>

                {/* Filtro de Experiência */}
                <div>
                  <label className="font-pixel text-[9px] text-slate-400 block mb-1">NÍVEL DE EXPERIÊNCIA:</label>
                  <select
                    value={candidateExpFilter}
                    onChange={(e) => setCandidateExpFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono text-white p-1.5 outline-none focus:border-sky-400"
                  >
                    <option value="all">Todas as Experiências</option>
                    <option value="estagiario">Estágio (Iniciante)</option>
                    <option value="junior">Júnior (Operacional)</option>
                    <option value="pleno">Pleno (Equilíbrio)</option>
                    <option value="senior">Sênior (Alta Competência)</option>
                    <option value="especialista">Especialista / Liderança</option>
                  </select>
                </div>

                {/* Filtro de Departamento */}
                <div>
                  <label className="font-pixel text-[9px] text-slate-400 block mb-1">DEPARTAMENTO:</label>
                  <select
                    value={candidateDeptFilter}
                    onChange={(e) => setCandidateDeptFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-xs font-mono text-white p-1.5 outline-none focus:border-sky-400"
                  >
                    <option value="all">Todos os Departamentos</option>
                    <option value="Producao">Produção</option>
                    <option value="Vendas">Vendas</option>
                    <option value="RH">Recursos Humanos</option>
                    <option value="Financeiro">Financeiro</option>
                    <option value="Juridico">Jurídico</option>
                    <option value="TI">TI & Suporte</option>
                    <option value="Geral">Geral</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Lista de Candidatos Filtrados */}
            {filteredCandidates.length === 0 ? (
              <div className="p-8 bg-slate-900 border-2 border-slate-700 text-center space-y-2">
                <p className="font-pixel text-xs text-amber-400">Nenhum profissional encontrado com os filtros selecionados.</p>
                <PixelButton
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setCandidateRoleFilter('all');
                    setCandidateExpFilter('all');
                    setCandidateDeptFilter('all');
                  }}
                >
                  Ver Todos os Candidatos
                </PixelButton>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCandidates.map((cand) => {
                  const isSelected = selectedCandidateIds.includes(cand.id);
                  const expMeta = EXPERIENCE_LABELS[cand.experienceLevel || 'junior'];
                  const dailyCost = Math.round(cand.salary / 22);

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

                          <div className="flex flex-wrap gap-1 mt-1 mb-2">
                            <PixelBadge bg="#334155">{getRoleTitle(cand.role)}</PixelBadge>
                            <PixelBadge bg={expMeta.badgeColor}>{expMeta.label}</PixelBadge>
                            <PixelBadge bg="#1e293b">{cand.department}</PixelBadge>
                          </div>

                          <p className="font-screen text-[11px] text-slate-300 italic mb-2">
                            "{cand.currentThought}"
                          </p>

                          {/* Barras de Atributos */}
                          <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px] text-slate-400 bg-slate-950/80 p-2 border border-slate-800">
                            <div>
                              Competência: <span className="text-sky-300 font-bold">{cand.skills.competence}%</span>
                            </div>
                            <div>
                              Lealdade: <span className="text-emerald-300 font-bold">{cand.skills.loyalty}%</span>
                            </div>
                            <div>
                              Iniciativa: <span className="text-amber-300 font-bold">{cand.skills.initiative}%</span>
                            </div>
                            <div>
                              Drama/Fofoca: <span className="text-rose-400 font-bold">{cand.skills.drama}%</span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-slate-800">
                            <div className="font-mono text-xs">
                              <span className="text-slate-400">Salário CLT: </span>
                              <span className="text-amber-300 font-bold">{formatCurrency(cand.salary)}/mês</span>
                              <span className="text-slate-500 text-[10px]"> (~{formatCurrency(dailyCost)}/dia)</span>
                            </div>

                            <PixelBadge bg={isSelected ? '#16a34a' : '#475569'}>
                              {isSelected ? 'CONTRATADO' : 'SELECIONAR'}
                            </PixelBadge>
                          </div>
                        </div>
                      </div>
                    </SelectionCard>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* STEP 7: Inauguração & Resumo Geral */}
        {currentStep === 7 && (
          <div className="flex flex-col gap-6">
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
                    <span className="text-amber-300 font-bold flex items-center gap-2">
                      <PixelAvatar customization={president} size={24} mood={president.mood || 'normal'} />
                      {president.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Dificuldade Escolhida:</span>
                    <span className="text-yellow-400 font-bold">{selectedDifficulty.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tributação do Governo:</span>
                    <span className="text-rose-400 font-bold">{(selectedDifficulty.taxRate * 100).toFixed(0)}% s/ faturamento</span>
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
                    <span className="text-white">{desksToBuy} mesas configuradas individualmente</span>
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
                    <span className="text-slate-400">Empréstimo Bancário Inicial:</span>
                    <span className="text-emerald-400 font-bold">+{formatCurrency(startingLoan)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Caução de Aluguel:</span>
                    <span className="text-rose-400">-{formatCurrency(depositCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Investimento em Mobília & PCs:</span>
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
          {currentStep < 7 ? (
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
