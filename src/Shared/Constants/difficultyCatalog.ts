import type { GameDifficulty } from '@/Shared/Types';

export interface DifficultyOption {
  id: GameDifficulty;
  title: string;
  subtitle: string;
  startingLoan: number;
  monthlyInterestRate: number;
  taxRate: number;
  installments: number;
  monthlyInstallment: number;
  totalDebt: number;
  description: string;
  badge: string;
  color: string;
  perks: string[];
  warnings: string[];
}

export const DIFFICULTY_OPTIONS: DifficultyOption[] = [
  {
    id: 'normal',
    title: 'Modo Normal (Empreendedor Tradicional)',
    subtitle: 'Crédito acessível e ambiente regulatório favorável',
    startingLoan: 100000,
    monthlyInterestRate: 0.025,
    taxRate: 0.06, // 6% Imposto sobre faturamento bruto
    installments: 36,
    monthlyInstallment: 3800,
    totalDebt: 136800,
    description: 'Linha de crédito corporativa incentivada com carência suave. Ideal para estruturar a empresa com folga financeira.',
    badge: '⭐ RECOMENDADO',
    color: '#059669',
    perks: [
      'Empréstimo inicial de R$ 100.000,00',
      'Tributação suave de 6% sobre vendas (Simples Nacional)',
      'Juros bancários moderados de 2,5% ao mês',
      'Fiscalização governamental flexível',
    ],
    warnings: [
      'Parcelas mensais de R$ 3.800,00 no dia 01 de cada mês',
    ],
  },
  {
    id: 'dificil',
    title: 'Modo Difícil (Crise de Mercado & Juros Altos)',
    subtitle: 'Crédito restrito e carga tributária pesada',
    startingLoan: 60000,
    monthlyInterestRate: 0.045,
    taxRate: 0.12, // 12% Imposto sobre faturamento bruto
    installments: 36,
    monthlyInstallment: 2950,
    totalDebt: 106200,
    description: 'Crédito bancário mais apertado e carga tributária dobrada. Exige precisão contábil e controle rigoroso de despesas.',
    badge: '🔥 DESAFIADOR',
    color: '#d97706',
    perks: [
      'Empréstimo de R$ 60.000,00 (capital de giro limitado)',
      'Margens de erro menores e maior valorização de eficiência',
    ],
    warnings: [
      'Tributação pesada de 12% sobre todas as receitas de vendas',
      'Juros comerciais elevados de 4,5% ao mês',
      'Parcela bancária mensal de R$ 2.950,00',
    ],
  },
  {
    id: 'musk_must_die',
    title: 'MUSK MUST DIE (Hardcore Implacável)',
    subtitle: 'O governo quer seu couro e o banco não perdoa um centavo',
    startingLoan: 30000,
    monthlyInterestRate: 0.08,
    taxRate: 0.20, // 20% Imposto sobre faturamento bruto
    installments: 36,
    monthlyInstallment: 2450,
    totalDebt: 88200,
    description: 'Modo para veteranos insanos: capital inicial de apenas R$ 30.000, governo implacável confiscando 20% de todo faturamento bruto e juros predatórios.',
    badge: '💀 MUSK MUST DIE',
    color: '#e11d48',
    perks: [
      'Glória eterna caso consiga construir um império lucrativo!',
    ],
    warnings: [
      'Empréstimo inicial de apenas R$ 30.000,00 (qualquer deslize quebra a firma)',
      'Tributação voraz do governo de 20% sobre todo o faturamento',
      'Juros agiotas de 8,0% ao mês (36x de R$ 2.450,00)',
      'Margens comerciais 25% mais apertadas pela agressividade do mercado',
      'Risco altíssimo de insolvência nas primeiras semanas',
    ],
  },
];
