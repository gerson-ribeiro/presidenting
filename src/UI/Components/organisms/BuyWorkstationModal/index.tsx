import React, { useState, useMemo } from 'react';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import {
  COMPUTER_PRESETS,
  CUSTOM_DESKTOP_TIERS,
  OS_OPTIONS,
  RAM_UPGRADE_OPTIONS,
  BASE_DESK_FURNITURE_COST,
} from '@/Shared/Constants/hardwareCatalog';
import type { ComputerDeviceType, OperatingSystemType } from '@/Shared/Types';
import { formatCurrency } from '@/Shared/Utils/formatters';
import {
  Monitor,
  Laptop,
  Cpu,
  Check,
  AlertTriangle,
  Hammer,
} from 'lucide-react';

export interface BuyWorkstationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDesksCount: number;
  maxDesksCapacity: number;
  cash: number;
  onConfirmBuy: (config: {
    computerType: ComputerDeviceType;
    computerModel: string;
    os: OperatingSystemType;
    cpu: string;
    ramGb: number;
    storage: string;
    totalStationCost: number;
  }) => void;
  onOpenRenovationModal?: () => void;
}

export const BuyWorkstationModal: React.FC<BuyWorkstationModalProps> = ({
  isOpen,
  onClose,
  currentDesksCount,
  maxDesksCapacity,
  cash,
  onConfirmBuy,
  onOpenRenovationModal,
}) => {
  const [mode, setMode] = useState<'preset' | 'custom'>('preset');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('preset-pc-basic');

  // Custom configuration states
  const [customDeviceType, setCustomDeviceType] = useState<ComputerDeviceType>('desktop');
  const [customTierId, setCustomTierId] = useState<string>('tier-entry');
  const [customOs, setCustomOs] = useState<OperatingSystemType>('Linux');
  const [customRamGb, setCustomRamGb] = useState<number>(4);

  const isCapacityFull = currentDesksCount >= maxDesksCapacity;

  const selectedPreset = useMemo(() => {
    return COMPUTER_PRESETS.find((p) => p.id === selectedPresetId) || COMPUTER_PRESETS[0];
  }, [selectedPresetId]);

  const selectedCustomTier = useMemo(() => {
    return CUSTOM_DESKTOP_TIERS.find((t) => t.id === customTierId) || CUSTOM_DESKTOP_TIERS[0];
  }, [customTierId]);

  const computerCost = useMemo(() => {
    if (mode === 'preset') {
      return selectedPreset.totalCost;
    }
    const osObj = OS_OPTIONS.find((o) => o.id === customOs);
    const osCost = osObj ? osObj.licenseCost : 0;
    const ramExtra = customRamGb > selectedCustomTier.baseRamGb ? (customRamGb - selectedCustomTier.baseRamGb) * 25 : 0;
    const deviceExtra = customDeviceType === 'notebook' ? 300 : 0;
    return selectedCustomTier.hardwareCost + osCost + ramExtra + deviceExtra;
  }, [mode, selectedPreset, selectedCustomTier, customOs, customRamGb, customDeviceType]);

  const totalStationCost = BASE_DESK_FURNITURE_COST + computerCost;
  const canAfford = cash >= totalStationCost;

  const handleConfirm = () => {
    if (isCapacityFull || !canAfford) return;

    if (mode === 'preset') {
      onConfirmBuy({
        computerType: selectedPreset.deviceType,
        computerModel: selectedPreset.modelName,
        os: selectedPreset.os,
        cpu: selectedPreset.cpu,
        ramGb: selectedPreset.ramGb,
        storage: selectedPreset.storage,
        totalStationCost,
      });
    } else {
      onConfirmBuy({
        computerType: customDeviceType,
        computerModel: customDeviceType === 'notebook' ? `Notebook Customizado (${customOs})` : `PC Customizado (${customOs})`,
        os: customOs,
        cpu: selectedCustomTier.cpu,
        ramGb: customRamGb,
        storage: selectedCustomTier.baseStorage,
        totalStationCost,
      });
    }
    onClose();
  };

  return (
    <PixelModal
      isOpen={isOpen}
      onClose={onClose}
      title="🖥️ COMPRA DE ESTAÇÃO DE TRABALHO & COMPUTADOR"
      maxWidth="780px"
      borderColor="#38bdf8"
    >
      <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
        {/* Status de Ocupação & Caixa */}
        <div className="bg-slate-900 border border-slate-700 p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-slate-400 block">Capacidade Física da Sede:</span>
            <span className="font-pixel text-sky-400">
              {currentDesksCount} / {maxDesksCapacity} mesas liberadas
            </span>
          </div>
          <div className="text-right">
            <span className="text-slate-400 block">Saldo em Caixa:</span>
            <span className={`font-pixel font-bold ${cash < totalStationCost ? 'text-rose-400' : 'text-emerald-400'}`}>
              {formatCurrency(cash)}
            </span>
          </div>
        </div>

        {/* Alerta de Capacidade Esgotada */}
        {isCapacityFull && (
          <div className="p-3 bg-rose-950/80 border-2 border-rose-800 text-xs text-rose-300 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="shrink-0 text-rose-400" size={18} />
              <span>
                Capacidade física do escritório atingida ({maxDesksCapacity} mesas). É necessário alugar um anexo predial ou mudar de sede para instalar novas estações.
              </span>
            </div>
            {onOpenRenovationModal && (
              <PixelButton
                variant="gold"
                size="sm"
                onClick={() => {
                  onClose();
                  onOpenRenovationModal();
                }}
              >
                <Hammer size={12} className="inline mr-1" />
                Alugar Anexo
              </PixelButton>
            )}
          </div>
        )}

        {/* Seleção de Modo: Presets vs Customizado */}
        <div className="flex gap-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setMode('preset')}
            className={`px-3 py-2 font-pixel text-[10px] border cursor-pointer transition ${
              mode === 'preset'
                ? 'bg-sky-600 border-sky-300 text-white'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <Laptop size={12} className="inline mr-1.5" />
            Notebooks & PCs Prontos
          </button>
          <button
            onClick={() => setMode('custom')}
            className={`px-3 py-2 font-pixel text-[10px] border cursor-pointer transition ${
              mode === 'custom'
                ? 'bg-sky-600 border-sky-300 text-white'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <Cpu size={12} className="inline mr-1.5" />
            Montar PC Customizado
          </button>
        </div>

        {/* Modo 1: Presets Prontos */}
        {mode === 'preset' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COMPUTER_PRESETS.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              const unitCost = BASE_DESK_FURNITURE_COST + preset.totalCost;

              return (
                <div
                  key={preset.id}
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`p-3 border-2 cursor-pointer transition flex flex-col justify-between ${
                    isSelected
                      ? 'bg-sky-950/80 border-sky-400'
                      : 'bg-slate-900 border-slate-700 hover:border-slate-500'
                  }`}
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

                    <p className="font-screen text-[11px] text-slate-300 mb-2">
                      {preset.description}
                    </p>

                    <div className="bg-slate-950 p-2 border border-slate-800 font-mono text-[10px] space-y-1 text-slate-400">
                      <div>Processador: <span className="text-slate-200">{preset.cpu}</span></div>
                      <div>Memória: <span className="text-sky-300">{preset.ramGb}GB RAM • {preset.storage}</span></div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between font-mono text-xs">
                    <span className="text-slate-400">Mesa + Computador:</span>
                    <span className="font-pixel font-bold text-amber-300">{formatCurrency(unitCost)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Modo 2: Customizado */
          <div className="bg-slate-900 border border-slate-700 p-4 space-y-3">
            {/* Formato */}
            <div>
              <span className="font-pixel text-[10px] text-slate-300 block mb-1">FORMATO DO EQUIPAMENTO:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setCustomDeviceType('desktop')}
                  className={`px-3 py-1.5 font-pixel text-[10px] border cursor-pointer ${
                    customDeviceType === 'desktop'
                      ? 'bg-sky-700 border-sky-300 text-white'
                      : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  🖥️ Gabinete Desktop
                </button>
                <button
                  onClick={() => setCustomDeviceType('notebook')}
                  className={`px-3 py-1.5 font-pixel text-[10px] border cursor-pointer ${
                    customDeviceType === 'notebook'
                      ? 'bg-sky-700 border-sky-300 text-white'
                      : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  💻 Carcaça Notebook (+R$ 300)
                </button>
              </div>
            </div>

            {/* Hardware Tier */}
            <div>
              <span className="font-pixel text-[10px] text-slate-300 block mb-1">PROCESSADOR & GABINETE:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CUSTOM_DESKTOP_TIERS.map((tier) => (
                  <div
                    key={tier.id}
                    onClick={() => {
                      setCustomTierId(tier.id);
                      setCustomRamGb(tier.baseRamGb);
                    }}
                    className={`p-2 border cursor-pointer transition ${
                      customTierId === tier.id
                        ? 'bg-sky-950 border-sky-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs mb-0.5">
                      <span className="font-pixel text-[10px] text-amber-300">{tier.name}</span>
                      <span className="font-mono text-emerald-400 font-bold">{formatCurrency(tier.hardwareCost)}</span>
                    </div>
                    <p className="font-screen text-[10px] text-slate-400">{tier.cpu}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Sistema Operacional */}
            <div>
              <span className="font-pixel text-[10px] text-slate-300 block mb-1">SISTEMA OPERACIONAL (SO):</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {OS_OPTIONS.map((osOption) => (
                  <div
                    key={osOption.id}
                    onClick={() => setCustomOs(osOption.id)}
                    className={`p-2 border cursor-pointer transition ${
                      customOs === osOption.id
                        ? 'bg-sky-950 border-sky-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="font-pixel text-[10px] text-white">{osOption.name}</span>
                      {customOs === osOption.id && <Check size={12} className="text-sky-400" />}
                    </div>
                    <PixelBadge bg={osOption.licenseCost === 0 ? '#059669' : '#1e3a8a'}>
                      {osOption.badge}
                    </PixelBadge>
                  </div>
                ))}
              </div>
            </div>

            {/* Memória RAM */}
            <div>
              <span className="font-pixel text-[10px] text-slate-300 block mb-1">MEMÓRIA RAM:</span>
              <div className="flex flex-wrap gap-2">
                {RAM_UPGRADE_OPTIONS.map((ram) => (
                  <button
                    key={ram.ramGb}
                    onClick={() => setCustomRamGb(ram.ramGb)}
                    className={`px-3 py-1 font-pixel text-[9px] border cursor-pointer ${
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

        {/* Resumo Final de Investimento */}
        <div className="bg-slate-950 p-3 border-2 border-amber-500/80 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
          <div>
            <span className="text-slate-400 block text-[10px]">CUSTO TOTAL DA ESTAÇÃO:</span>
            <div className="text-slate-300 text-[11px]">
              Mesa Ergonômica ({formatCurrency(BASE_DESK_FURNITURE_COST)}) + PC ({formatCurrency(computerCost)})
            </div>
          </div>

          <div className="text-right">
            <span className="text-slate-400 block text-[10px]">VALOR A PAGAR:</span>
            <span className="font-pixel text-sm font-bold text-amber-300">{formatCurrency(totalStationCost)}</span>
          </div>
        </div>

        {/* Footer com Botões */}
        <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
          <PixelButton variant="primary" size="md" onClick={onClose}>
            Cancelar
          </PixelButton>

          <PixelButton
            variant="success"
            size="md"
            disabled={isCapacityFull || !canAfford}
            onClick={handleConfirm}
          >
            <Monitor size={14} className="inline mr-1" />
            Comprar e Instalar Estação ({formatCurrency(totalStationCost)})
          </PixelButton>
        </div>
      </div>
    </PixelModal>
  );
};
