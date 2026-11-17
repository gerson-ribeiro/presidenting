import type { ComputerConfig, OperatingSystemType, HardwareTier } from '@/Shared/Types';

export const BASE_DESK_FURNITURE_COST = 450; // Mesa de escritório corporativa melamínica com calha

export const COMPUTER_PRESETS: (ComputerConfig & { id: string })[] = [
  {
    id: 'preset-pc-basic',
    modelName: 'PC Econômico Escritório',
    deviceType: 'desktop',
    os: 'Linux',
    cpu: 'Intel Celeron Dual-Core G5905 3.5GHz',
    ramGb: 4,
    storage: 'SSD 120GB',
    hardwareCost: 1650,
    osCost: 0,
    totalCost: 1650,
    tier: 'entry',
    isPreset: true,
    description: 'Desktop de entrada com Linux Ubuntu LTS. Preço acessível e sem custo de licença de SO. Ideal para rotinas simples.',
  },
  {
    id: 'preset-notebook-entry',
    modelName: 'Notebook Básico Portátil',
    deviceType: 'notebook',
    os: 'Linux',
    cpu: 'Intel Pentium Silver N5030 Quad-Core',
    ramGb: 4,
    storage: 'SSD 128GB',
    hardwareCost: 1950,
    osCost: 0,
    totalCost: 1950,
    tier: 'entry',
    isPreset: true,
    description: 'Notebook de entrada compacto com Linux pré-instalado. Praticidade e portabilidade para funções de campo e apoio.',
  },
  {
    id: 'preset-pc-standard',
    modelName: 'PC Desktop Comercial',
    deviceType: 'desktop',
    os: 'Windows',
    cpu: 'Intel Core i3 12ª Geração 3.3GHz',
    ramGb: 8,
    storage: 'SSD 256GB',
    hardwareCost: 2300,
    osCost: 450,
    totalCost: 2750,
    tier: 'mid',
    isPreset: true,
    description: 'Desktop padrão corporativo com licença oficial do Windows 11 Pro OEM. Robusto para planilhas e multitarefas comerciais.',
  },
  {
    id: 'preset-notebook-corporate',
    modelName: 'Notebook Dell Vostro Corp',
    deviceType: 'notebook',
    os: 'Windows',
    cpu: 'Intel Core i5 13ª Geração 10-Core',
    ramGb: 8,
    storage: 'SSD 512GB NVMe',
    hardwareCost: 3700,
    osCost: 450,
    totalCost: 4150,
    tier: 'mid',
    isPreset: true,
    description: 'Notebook corporativo de alta durabilidade com Windows 11 Pro. Teclado ergonômico, tela antirreflexo e garantia estendida.',
  },
  {
    id: 'preset-pc-workstation',
    modelName: 'Workstation Pro Performance',
    deviceType: 'desktop',
    os: 'Windows',
    cpu: 'AMD Ryzen 7 5700G Octa-Core 4.6GHz',
    ramGb: 16,
    storage: 'SSD NVMe 1TB',
    hardwareCost: 5900,
    osCost: 450,
    totalCost: 6350,
    tier: 'high',
    isPreset: true,
    description: 'Estação gráfica de alta performance com 16GB de RAM e Windows 11 Pro. Execução ultrarrápida para engenharia e finanças.',
  },
  {
    id: 'preset-notebook-mac',
    modelName: 'MacBook Air M2',
    deviceType: 'notebook',
    os: 'macOS',
    cpu: 'Apple Silicon M2 8-Core CPU / 8-Core GPU',
    ramGb: 16,
    storage: 'SSD 512GB',
    hardwareCost: 8499,
    osCost: 0,
    totalCost: 8499,
    tier: 'ultra',
    isPreset: true,
    description: 'Notebook de altíssimo prestígio com macOS integrado. Prestígio máximo para impressionar diretores e elevar moral.',
  },
];

export interface CustomHardwareOption {
  id: string;
  name: string;
  cpu: string;
  baseRamGb: number;
  baseStorage: string;
  hardwareCost: number;
  tier: HardwareTier;
  description: string;
}

export const CUSTOM_DESKTOP_TIERS: CustomHardwareOption[] = [
  {
    id: 'tier-entry',
    name: 'Hardware Básico de Escritório',
    cpu: 'Intel Celeron Dual-Core 3.5GHz',
    baseRamGb: 4,
    baseStorage: 'SSD 120GB',
    hardwareCost: 1650,
    tier: 'entry',
    description: 'Configuração simples para tarefas essenciais de digitação e navegação.',
  },
  {
    id: 'tier-mid',
    name: 'Hardware Intermediário Multitarefa',
    cpu: 'Intel Core i5 12ª Geração',
    baseRamGb: 8,
    baseStorage: 'SSD 256GB',
    hardwareCost: 2300,
    tier: 'mid',
    description: 'Equilíbrio ideal entre custo e desempenho para colaboradores de vendas e análise.',
  },
  {
    id: 'tier-high',
    name: 'Hardware Avançado Workstation',
    cpu: 'AMD Ryzen 7 Octa-Core 4.6GHz',
    baseRamGb: 16,
    baseStorage: 'SSD 512GB',
    hardwareCost: 3700,
    tier: 'high',
    description: 'Alta capacidade de processamento sem engasgos ou travamentos operacionais.',
  },
  {
    id: 'tier-ultra',
    name: 'Hardware Ultra High-End Enterprise',
    cpu: 'Intel Core i9 16-Core 5.4GHz',
    baseRamGb: 32,
    baseStorage: 'SSD NVMe 1TB',
    hardwareCost: 5900,
    tier: 'ultra',
    description: 'Poder computacional de topo de linha para lideranças técnicas e diretores.',
  },
];

export const OS_OPTIONS: Array<{
  id: OperatingSystemType;
  name: string;
  licenseCost: number;
  description: string;
  badge: string;
}> = [
  {
    id: 'Linux',
    name: 'Linux (Ubuntu / Debian LTS)',
    licenseCost: 0,
    description: 'Sistema Operacional Open Source gratuito. Sem custo de licenciamento.',
    badge: 'Grátis (Open Source)',
  },
  {
    id: 'Windows',
    name: 'Windows 11 Pro Corporativo',
    licenseCost: 450,
    description: 'Licença comercial oficial Microsoft OEM. Padrão universal corporativo.',
    badge: 'Licença R$ 450,00',
  },
  {
    id: 'macOS',
    name: 'macOS Apple',
    licenseCost: 1200,
    description: 'Sistema integrado Apple voltado a design, estabilidade e prestígio corporativo.',
    badge: 'Licença / Setup R$ 1.200,00',
  },
];

export const RAM_UPGRADE_OPTIONS = [
  { ramGb: 4, addedCost: 0, label: '4 GB RAM (Básico)' },
  { ramGb: 8, addedCost: 180, label: '8 GB RAM (+R$ 180)' },
  { ramGb: 16, addedCost: 380, label: '16 GB RAM (+R$ 380)' },
  { ramGb: 32, addedCost: 780, label: '32 GB RAM (+R$ 780)' },
];

export const STORAGE_UPGRADE_OPTIONS = [
  { storage: 'SSD 128GB', addedCost: 0, label: 'SSD 128GB' },
  { storage: 'SSD 256GB', addedCost: 140, label: 'SSD 256GB (+R$ 140)' },
  { storage: 'SSD 512GB', addedCost: 280, label: 'SSD 512GB (+R$ 280)' },
  { storage: 'SSD 1TB', addedCost: 550, label: 'SSD 1TB NVMe (+R$ 550)' },
];
