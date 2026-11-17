import React, { useState, useEffect } from 'react';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';
import { PromotionRoleSelector } from '@/UI/Components/molecules/PromotionRoleSelector';
import type { BranchOffice, Employee, EmployeeDailyTask, DepartmentType, EmployeeDelegatedRole } from '@/Shared/Types';
import { BRANCH_MANAGER_ELIGIBLE_ROLES } from '@/Shared/Constants/branchCatalog';
import { formatCurrency, getRoleTitle, getStatusBadge } from '@/Shared/Utils/formatters';
import {
  ModalContent,
  TabNavigation,
  TabButton,
  EmployeeHeaderCard,
  StatMeterRow,
  StatMeterBar,
  StatMeterFill,
  ActionGrid,
  ActionCard,
  DialogQuote,
} from './style';
import {
  Target,
  Sparkles,
  AlertTriangle,
  Coffee,
  Boxes,
  TrendingUp,
  GraduationCap,
  Sparkle,
  Award,
  UserX,
  Building,
  Crown,
} from 'lucide-react';

export interface EmployeeInteractionModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
  companyLevel?: number;
  companyCash?: number;
  onSetDailyTask: (employeeId: string, task: EmployeeDailyTask) => void;
  hasBroncaSemCulpa?: boolean;
  hasCafeTurbinado?: boolean;
  onSetDelegatedRole?: (employeeId: string, role: EmployeeDelegatedRole) => void;
  onTransferDepartment: (employeeId: string, department: DepartmentType, isCynicalPunishment?: boolean) => void;
  onGiveFeedback: (employeeId: string, type: 'praise' | 'reprimand' | 'coffee') => void;
  onPromote: (employeeId: string, targetRole?: Employee['role'], newSalary?: number) => void;
  onFire: (employeeId: string, type: 'justa_causa' | 'sem_justa_causa', reason: string) => void;
  branches?: BranchOffice[];
  managedBranch?: BranchOffice | null;
  onAssignBranchManager?: (branchId: string, employeeId: string | null) => void;
}

export const EmployeeInteractionModal: React.FC<EmployeeInteractionModalProps> = ({
  isOpen,
  onClose,
  employee,
  companyLevel = 1,
  companyCash = 10000,
  hasBroncaSemCulpa,
  hasCafeTurbinado,
  onSetDailyTask,
  onSetDelegatedRole,
  onTransferDepartment,
  onGiveFeedback,
  onPromote,
  onFire,
  branches = [],
  managedBranch = null,
  onAssignBranchManager,
}) => {
  const [activeTab, setActiveTab] = useState<'visao_geral' | 'delegacoes' | 'tarefas' | 'feedbacks' | 'carreira'>('visao_geral');
  const [isCynicalMode, setIsCynicalMode] = useState<boolean>(false);

  const ALL_ROLES_HIERARCHY: Employee['role'][] = [
    'estagiario',
    'auxiliar',
    'assistente',
    'analista',
    'coordenador',
    'supervisor',
    'gerente',
    'diretor',
    'vice_presidente',
  ];

  const currentRoleIdx = employee ? ALL_ROLES_HIERARCHY.indexOf(employee.role) : -1;
  const eligiblePromotionRoles = currentRoleIdx >= 0 ? ALL_ROLES_HIERARCHY.slice(currentRoleIdx + 1) : [];
  const firstEligibleRole = eligiblePromotionRoles[0] || 'vice_presidente';
  const isMaxRole = !employee || employee.role === 'vice_presidente' || eligiblePromotionRoles.length === 0;

  const [selectedTargetRole, setSelectedTargetRole] = useState<Employee['role']>(firstEligibleRole);
  const [isPromotionSelectorOpen, setIsPromotionSelectorOpen] = useState(false);

  useEffect(() => {
    setSelectedTargetRole(firstEligibleRole);
    setActiveTab('visao_geral');
    setIsCynicalMode(false);
    setIsPromotionSelectorOpen(false);
  }, [employee?.id, employee?.role, firstEligibleRole, isOpen]);

  if (!employee) return null;

  const dailySalary = Math.round(employee.salary / 22);
  const statusBadge = getStatusBadge(employee.status);

  const dailyTasksList: Array<{
    id: EmployeeDailyTask;
    title: string;
    description: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'focus_productivity',
      title: 'Foco em Produção',
      description: '+35% de velocidade e unidades produzidas no setor fabril.',
      icon: <Boxes size={18} className="text-amber-400" />,
    },
    {
      id: 'focus_sales',
      title: 'Foco em Vendas',
      description: '+40% no volume de prospecção e fechamento comercial.',
      icon: <TrendingUp size={18} className="text-emerald-400" />,
    },
    {
      id: 'wellness_rest',
      title: 'Descompressão na Copa',
      description: '+15 Moral, +20 Energia. Descanso e relaxamento durante a jornada.',
      icon: <Coffee size={18} className="text-sky-400" />,
    },
    {
      id: 'training',
      title: 'Capacitação & Treinamento',
      description: '+5 de Competência profissional através de manuais corporativos.',
      icon: <GraduationCap size={18} className="text-indigo-400" />,
    },
    {
      id: 'cleaning',
      title: 'Auxílio na Limpeza',
      description: 'Ajuda a manter o escritório higienizado e reduz sujeira predial.',
      icon: <Sparkle size={18} className="text-teal-400" />,
    },
    {
      id: 'normal',
      title: 'Atividades Padrão',
      description: 'Execução equilibrada da rotina de trabalho habitual.',
      icon: <Target size={18} className="text-slate-400" />,
    },
  ];

  const delegatedRolesList: Array<{
    id: EmployeeDelegatedRole;
    title: string;
    description: string;
    icon: string;
    badge: string;
  }> = [
    {
      id: 'purchasing_manager',
      title: 'Gestor de Compras & Suprimentos',
      description: 'Monitora o estoque de matéria-prima e compra automaticamente do fornecedor padrão quando o estoque cair abaixo de 25 un.',
      icon: '📦',
      badge: 'SUPRIMENTOS',
    },
    {
      id: 'production_supervisor',
      title: 'Supervisor de Linha de Produção',
      description: 'Supervisiona a fabricação de produtos, garantindo produção contínua em lotes enquanto houver insumos industriais.',
      icon: '🏭',
      badge: 'FÁBRICA',
    },
    {
      id: 'pricing_manager',
      title: 'Gestor de Preços e Margem Comercial',
      description: 'Analisa a demanda de mercado e ajusta o preço ótimo de venda dos produtos para maximizar o lucro.',
      icon: '🏷️',
      badge: 'PRICING',
    },
    {
      id: 'treasury_manager',
      title: 'Tesoureiro e Contas a Pagar',
      description: 'Quita faturas de fornecedores, administra pagamentos e amortiza parcelas de empréstimo quando houver caixa disponível.',
      icon: '💰',
      badge: 'TESOURARIA',
    },
    {
      id: 'legal_counsel',
      title: 'Assessor Jurídico e Compliance',
      description: 'Contesta processos trabalhistas, negocia acordos e blinda a empresa contra multas e sanções.',
      icon: '⚖️',
      badge: 'JURÍDICO',
    },
    {
      id: 'market_trader',
      title: 'Operador de Ações e Bolsa',
      description: 'Acompanha o pregão da B3-Pixel e oportunidades na Gazeta dos Negócios.',
      icon: '📈',
      badge: 'B3-PIXEL',
    },
    {
      id: 'it_technician',
      title: 'Técnico de Suporte de TI & Infra',
      description: 'Conserta computadores com defeito imediatamente sem custo avulso e atende reclamações de lentidão de máquinas.',
      icon: '💻',
      badge: 'SUPORTE TI',
    },
    {
      id: 'none',
      title: 'Sem Delegação Especial (Padrão)',
      description: 'O colaborador foca exclusivamente nas suas atribuições de rotina básica do setor contratado.',
      icon: '📋',
      badge: 'OPERACIONAL',
    },
  ];

  const availableDepartments: DepartmentType[] = [
    'Producao',
    'Vendas',
    'RH',
    'Financeiro',
    'Juridico',
    'TI',
    'Geral',
  ];

  const targetRoleIdx = ALL_ROLES_HIERARCHY.indexOf(selectedTargetRole);
  const roleJump = Math.max(1, targetRoleIdx - currentRoleIdx);
  const nextPromotedSalary = Math.round(employee.salary * Math.pow(1.25, roleJump));

  return (
    <PixelModal
      isOpen={isOpen}
      onClose={onClose}
      title={`Gestão de Colaborador: ${employee.name}`}
      maxWidth="780px"
      borderColor="#0284c7"
    >
      <ModalContent>
        {/* Header com dados essenciais do colaborador */}
        <EmployeeHeaderCard>
          <div className="flex items-center gap-4">
            <PixelAvatar seed={employee.avatarSeed} morale={employee.morale} size={52} />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-pixel text-sm text-white">{employee.name}</h3>
                <span className={`px-2 py-0.5 text-[10px] font-pixel ${statusBadge.color}`}>
                  {statusBadge.label}
                </span>
                {employee.delegatedRole && employee.delegatedRole !== 'none' && (
                  <PixelBadge bg="#d97706">
                    👑 LÍDER DELEGADO
                  </PixelBadge>
                )}
              </div>
              <p className="font-screen text-xs text-sky-300">
                {getRoleTitle(employee.role)} • Setor: {employee.department}
              </p>
              <p className="font-mono text-xs text-slate-400 mt-1">
                Contrato CLT • {employee.workstationId ? `Mesa ${employee.workstationId}` : 'Sem mesa fixa'}
              </p>
            </div>
          </div>

          <div className="flex flex-col md:items-end gap-1 bg-slate-950 p-2.5 border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="font-screen text-xs text-slate-400">Diária CLT:</span>
              <span className="font-mono text-xs font-bold text-emerald-400">
                {formatCurrency(dailySalary)}/dia
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-screen text-xs text-slate-400">Salário Mensal:</span>
              <span className="font-mono text-xs text-slate-300">
                {formatCurrency(employee.salary)}/mês
              </span>
            </div>
          </div>
        </EmployeeHeaderCard>

        {/* Abas de Navegação */}
        <TabNavigation>
          <TabButton
            $isActive={activeTab === 'visao_geral'}
            onClick={() => setActiveTab('visao_geral')}
          >
            📊 Visão Geral
          </TabButton>
          <TabButton
            $isActive={activeTab === 'delegacoes'}
            onClick={() => setActiveTab('delegacoes')}
          >
            👑 Delegação Executiva
          </TabButton>
          <TabButton
            $isActive={activeTab === 'tarefas'}
            onClick={() => setActiveTab('tarefas')}
          >
            🎯 Diretrizes Diárias
          </TabButton>
          <TabButton
            $isActive={activeTab === 'feedbacks'}
            onClick={() => setActiveTab('feedbacks')}
          >
            💬 Feedbacks
          </TabButton>
          <TabButton
            $isActive={activeTab === 'carreira'}
            onClick={() => setActiveTab('carreira')}
          >
            💼 Carreira & Lotação
          </TabButton>
        </TabNavigation>

        {/* Conteúdo Aba 1: Visão Geral */}
        {activeTab === 'visao_geral' && (
          <div className="space-y-4">
            <div>
              <span className="font-pixel text-[10px] text-sky-400 mb-1 block">PENSAMENTO ATUAL:</span>
              <DialogQuote>{employee.currentThought || 'Focado nas responsabilidades corporativas.'}</DialogQuote>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-900 border border-slate-800 p-3">
              <StatMeterRow>
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-slate-300">Moral:</span>
                  <span className="text-white font-bold">{employee.morale}/100</span>
                </div>
                <StatMeterBar>
                  <StatMeterFill
                    $percent={employee.morale}
                    $color={employee.morale >= 70 ? '#10b981' : employee.morale >= 40 ? '#f59e0b' : '#ef4444'}
                  />
                </StatMeterBar>
              </StatMeterRow>

              <StatMeterRow>
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-slate-300">Energia:</span>
                  <span className="text-white font-bold">{employee.energy}/100</span>
                </div>
                <StatMeterBar>
                  <StatMeterFill
                    $percent={employee.energy}
                    $color={employee.energy >= 60 ? '#38bdf8' : employee.energy >= 30 ? '#f59e0b' : '#ef4444'}
                  />
                </StatMeterBar>
              </StatMeterRow>

              <StatMeterRow>
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-slate-300">Produtividade:</span>
                  <span className="text-white font-bold">{employee.productivity}/100</span>
                </div>
                <StatMeterBar>
                  <StatMeterFill
                    $percent={employee.productivity}
                    $color={employee.productivity >= 75 ? '#8b5cf6' : employee.productivity >= 40 ? '#38bdf8' : '#94a3b8'}
                  />
                </StatMeterBar>
              </StatMeterRow>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-3 space-y-2">
              <span className="font-pixel text-[10px] text-slate-400">PERFIL PSICOLÓGICO & HABILIDADES:</span>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 font-mono text-xs">
                <div className="bg-slate-950 p-2 border border-slate-800">
                  <span className="text-slate-400">Competência:</span>
                  <p className="font-bold text-sky-400">{employee.skills.competence}/100</p>
                </div>
                <div className="bg-slate-950 p-2 border border-slate-800">
                  <span className="text-slate-400">Lealdade:</span>
                  <p className="font-bold text-emerald-400">{employee.skills.loyalty}/100</p>
                </div>
                <div className="bg-slate-950 p-2 border border-slate-800">
                  <span className="text-slate-400">Fofoca/Drama:</span>
                  <p className="font-bold text-amber-400">{employee.skills.drama}/100</p>
                </div>
                <div className="bg-slate-950 p-2 border border-slate-800">
                  <span className="text-slate-400">Iniciativa:</span>
                  <p className="font-bold text-purple-400">{employee.skills.initiative}/100</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Conteúdo Aba: Delegações Executivas */}
        {activeTab === 'delegacoes' && (
          <div className="space-y-3">
            <div className="bg-slate-900 border border-amber-600/40 p-3">
              <h4 className="font-pixel text-xs text-amber-300 flex items-center gap-2">
                <Crown size={14} /> Atribuição de Responsabilidades Presidenciais
              </h4>
              <p className="font-screen text-xs text-slate-300 mt-1">
                Ao delegar um papel executivo para este colaborador, ele assumirá autonomamente essa função durante o expediente.
                Sem colaboradores delegados, você (o Presidente) precisa executar todas as tarefas manualmente pelo painel!
              </p>
            </div>

            <ActionGrid>
              {delegatedRolesList.map((role) => {
                const isCurrent = (employee.delegatedRole || 'none') === role.id;
                return (
                  <ActionCard
                    key={role.id}
                    $isActive={isCurrent}
                    onClick={() => onSetDelegatedRole?.(employee.id, role.id)}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{role.icon}</span>
                          <span className="font-pixel text-[11px] text-white">{role.title}</span>
                        </div>
                        <PixelBadge bg={isCurrent ? '#d97706' : '#334155'}>
                          {role.badge}
                        </PixelBadge>
                      </div>
                      <p className="font-screen text-xs text-slate-300">{role.description}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex justify-end">
                      <PixelButton
                        size="sm"
                        variant={isCurrent ? 'warning' : 'primary'}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSetDelegatedRole?.(employee.id, role.id);
                        }}
                      >
                        {isCurrent ? '✓ Papel Delegado' : 'Delegar Função'}
                      </PixelButton>
                    </div>
                  </ActionCard>
                );
              })}
            </ActionGrid>
          </div>
        )}

        {/* Conteúdo Aba 2: Diretrizes Diárias */}
        {activeTab === 'tarefas' && (
          <div className="space-y-3">
            <p className="font-screen text-xs text-slate-300">
              Defina a diretriz de trabalho deste colaborador para a jornada atual. As tarefas alteram a produtividade, bônus de produção/vendas e o bem-estar do expediente.
            </p>

            <ActionGrid>
              {dailyTasksList.map((task) => {
                const isCurrent = (employee.dailyTask || 'normal') === task.id;
                return (
                  <ActionCard
                    key={task.id}
                    $isActive={isCurrent}
                    onClick={() => onSetDailyTask(employee.id, task.id)}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {task.icon}
                          <span className="font-pixel text-[11px] text-white">{task.title}</span>
                        </div>
                        {isCurrent && (
                          <PixelBadge bg="#0284c7">ATIVA</PixelBadge>
                        )}
                      </div>
                      <p className="font-screen text-xs text-slate-300">{task.description}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex justify-end">
                      <PixelButton
                        size="sm"
                        variant={isCurrent ? 'secondary' : 'primary'}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSetDailyTask(employee.id, task.id);
                        }}
                      >
                        {isCurrent ? '✓ Diretriz Ativa' : 'Ativar Diretriz'}
                      </PixelButton>
                    </div>
                  </ActionCard>
                );
              })}
            </ActionGrid>
          </div>
        )}

        {/* Conteúdo Aba 3: Diálogos & Feedbacks */}
        {activeTab === 'feedbacks' && (
          <div className="space-y-3">
            <p className="font-screen text-xs text-slate-300">
              Converse diretamente com o colaborador. O feedback imediato do Presidente influencia o moral, lealdade e reduz distrações durante o expediente.
            </p>

            <div className="flex flex-col gap-3">
              {/* Elogiar */}
              <ActionCard $variant="success" onClick={() => onGiveFeedback(employee.id, 'praise')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Sparkles className="text-emerald-400" size={18} />
                      <span className="font-pixel text-xs text-emerald-300">Elogiar Desempenho</span>
                    </div>
                    <p className="font-screen text-xs text-slate-300">
                      Parabenize pela dedicação e resultados corporativos.
                    </p>
                    <span className="font-mono text-xs text-emerald-400 font-bold block">
                      Efeitos: +15 Moral, +5 Lealdade
                    </span>
                  </div>
                  <PixelButton variant="success" size="sm">Elogiar</PixelButton>
                </div>
              </ActionCard>

              {/* Puxão de Orelha / Reclamar */}
              <ActionCard $variant="warning" onClick={() => onGiveFeedback(employee.id, 'reprimand')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className={hasBroncaSemCulpa ? 'text-yellow-400' : 'text-amber-400'} size={18} />
                      <span className="font-pixel text-xs text-amber-300">
                        {hasBroncaSemCulpa ? '🗣️ Bronca Pedagógica (Xingamento Coach)' : 'Dar Puxão de Orelha / Reclamar'}
                      </span>
                    </div>
                    <p className="font-screen text-xs text-slate-300">
                      {hasBroncaSemCulpa
                        ? 'Xingue e dê uma bronca firme na equipe com técnicas de coaching agressivo.'
                        : 'Chame a atenção por lentidão, procrastinação ou fofoca excessiva.'}
                    </p>
                    <span className={`font-mono text-xs font-bold block ${hasBroncaSemCulpa ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {hasBroncaSemCulpa
                        ? '👑 Efeito Habilidade: 0 Moral perdida, -20 Drama, +10 Produtividade (sem mimimi!)'
                        : 'Efeitos: -10 Moral, -15 Drama (interrompe fofocas e enrolação)'}
                    </span>
                  </div>
                  <PixelButton variant="warning" size="sm">
                    {hasBroncaSemCulpa ? 'Xingar / Bronca' : 'Admoestar'}
                  </PixelButton>
                </div>
              </ActionCard>

              {/* Pagar um Café */}
              <ActionCard $variant="primary" onClick={() => onGiveFeedback(employee.id, 'coffee')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Coffee className="text-sky-400" size={18} />
                      <span className="font-pixel text-xs text-sky-300">
                        {hasCafeTurbinado ? '☕ Espresso Italiano Sagrado' : 'Pagar um Café Expresso'}
                      </span>
                    </div>
                    <p className="font-screen text-xs text-slate-300">
                      Ofereça um café expresso cortesia do Presidente para reanimar a energia.
                    </p>
                    <span className="font-mono text-xs text-sky-400 font-bold block">
                      {hasCafeTurbinado
                        ? '☕ Efeito Habilidade: +10 Moral, +25 Energia (Recarga Máxima!)'
                        : 'Efeitos: +10 Moral, +15 Energia'}
                    </span>
                  </div>
                  <PixelButton variant="primary" size="sm">Pagar Café</PixelButton>
                </div>
              </ActionCard>
            </div>
          </div>
        )}

        {/* Conteúdo Aba 4: Carreira & Lotação */}
        {activeTab === 'carreira' && (
          <div className="space-y-4">
            {/* Lotação em Filial Regional (apenas líderes elegíveis) */}
            {onAssignBranchManager && (branches.length > 0 || managedBranch) && (
              <div className="bg-slate-900 border border-slate-800 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-[11px] text-sky-300">
                    🗺️ Lotação Regional (Filiais)
                  </span>
                  {managedBranch && (
                    <PixelBadge variant="info">
                      📍 {managedBranch.name} ({managedBranch.city})
                    </PixelBadge>
                  )}
                </div>
                {BRANCH_MANAGER_ELIGIBLE_ROLES.includes(employee.role) ? (
                  <div className="flex flex-wrap gap-2 items-center">
                    <select
                      aria-label="Selecionar filial para lotação"
                      className="bg-slate-950 text-slate-100 border border-slate-700 px-2 py-1 font-screen text-sm"
                      value={managedBranch?.id || ''}
                      onChange={(e) => {
                        const targetBranchId = e.target.value;
                        if (targetBranchId) {
                          onAssignBranchManager(targetBranchId, employee.id);
                        } else if (managedBranch) {
                          onAssignBranchManager(managedBranch.id, null);
                        }
                      }}
                    >
                      <option value="">🏢 Lotado na Sede Principal</option>
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          🗺️ Gerenciar {b.name} ({b.city}/{b.state})
                        </option>
                      ))}
                    </select>
                    {managedBranch && (
                      <PixelButton
                        size="sm"
                        variant="secondary"
                        onClick={() => onAssignBranchManager(managedBranch.id, null)}
                      >
                        Recolher à Sede
                      </PixelButton>
                    )}
                  </div>
                ) : (
                  <p className="font-screen text-xs text-slate-400">
                    Apenas cargos de liderança (Coordenador a Vice-Presidente) podem gerenciar filiais.
                  </p>
                )}
              </div>
            )}

            {/* Transferir Departamento */}
            <div className={`p-3 space-y-2 border transition-all ${
              isCynicalMode
                ? 'bg-rose-950/40 border-rose-800'
                : 'bg-slate-900 border-slate-800'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building size={16} className={isCynicalMode ? 'text-rose-400' : 'text-sky-400'} />
                  <span className={`font-pixel text-[11px] ${isCynicalMode ? 'text-rose-300' : 'text-white'}`}>
                    {isCynicalMode ? '😈 Transferência Punitiva (Castigo Cínico)' : 'Transferir de Departamento'}
                  </span>
                </div>
                <PixelButton
                  size="sm"
                  variant={isCynicalMode ? 'danger' : 'secondary'}
                  onClick={() => setIsCynicalMode(!isCynicalMode)}
                >
                  {isCynicalMode ? '✓ Modo Castigo Ativo' : '😈 Modo Castigo Cínico'}
                </PixelButton>
              </div>

              {isCynicalMode ? (
                <div className="bg-rose-950/80 border border-rose-700/60 p-2 font-screen text-xs text-rose-200 space-y-1">
                  <p className="font-bold text-rose-300">
                    &ldquo;Você estava infeliz no outro setor, te mudei pra esse pra ver se você se adapta!&rdquo;
                  </p>
                  <p className="text-[11px] text-rose-300/80">
                    ⚠️ <strong>Efeito Tóxico:</strong> Queda de 35 Moral, -25 Produtividade, +30 Drama. O colaborador passará a ter chances diárias de faltar com atestado médico (absent) e chegar com grandes atrasos (late).
                  </p>
                </div>
              ) : (
                <p className="font-screen text-xs text-slate-300">
                  Alocar o colaborador em outro departamento altera a equipe produtiva ou comercial.
                </p>
              )}

              {employee.isPunishedTransfer && (
                <div className="bg-amber-950/60 border border-amber-800/80 p-2 text-xs font-screen text-amber-200">
                  ⚠️ <strong>Colaborador Punido:</strong> Atualmente sob transferência de castigo patronal (desmotivado e propenso a atrasos e atestados).
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                {availableDepartments.map((dept) => {
                  const isCurrent = employee.department === dept;
                  return (
                    <button
                      key={dept}
                      disabled={isCurrent}
                      onClick={() => (isCynicalMode ? onTransferDepartment(employee.id, dept, true) : onTransferDepartment(employee.id, dept))}
                      className={`p-2 font-pixel text-[10px] text-left border flex items-center justify-between transition-colors ${
                        isCurrent
                          ? isCynicalMode
                            ? 'border-rose-500 bg-rose-950 text-white cursor-default'
                            : 'border-sky-500 bg-sky-950 text-white cursor-default'
                          : isCynicalMode
                          ? 'border-rose-800 bg-slate-950 text-rose-200 hover:border-rose-500 hover:bg-rose-950/60 hover:text-white'
                          : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-sky-400 hover:text-white'
                      }`}
                    >
                      <span>{dept}</span>
                      {isCurrent && (
                        <span className={`text-[9px] ${isCynicalMode ? 'text-rose-300' : 'text-sky-300'}`}>
                          Atual
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Promoção de Cargo */}
            <div className="bg-slate-900 border border-slate-800 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award size={16} className="text-emerald-400" />
                  <span className="font-pixel text-[11px] text-emerald-300">Plano de Carreira & Reconhecimento</span>
                </div>
                <PixelBadge bg={isMaxRole ? '#ca8a04' : '#059669'}>
                  {isMaxRole ? 'TOPO DA CARREIRA' : `+${(Math.pow(1.25, roleJump) * 100 - 100).toFixed(0)}% Salário`}
                </PixelBadge>
              </div>

              {isMaxRole ? (
                <div className="p-3 bg-amber-950/40 border border-amber-600/60 font-screen text-xs text-amber-300 flex items-center gap-2">
                  <Crown size={16} className="text-amber-400 shrink-0" />
                  <span>
                    <strong>Cargo Máximo Atingido:</strong> {employee.name} já ocupa o cargo de Vice-Presidente da empresa. Não há posições superiores para promoção.
                  </span>
                </div>
              ) : isPromotionSelectorOpen ? (
                <PromotionRoleSelector
                  currentRole={employee.role}
                  currentSalary={employee.salary}
                  companyLevel={companyLevel}
                  companyCash={companyCash}
                  onSelectRole={(newRole, newSalary) => {
                    onPromote(employee.id, newRole, newSalary);
                    setIsPromotionSelectorOpen(false);
                  }}
                  onCancel={() => setIsPromotionSelectorOpen(false)}
                />
              ) : (
                <>
                  <p className="font-screen text-xs text-slate-300">
                    Promover o colaborador avança sua hierarquia funcional e reajusta o salário para <strong>{formatCurrency(Math.round(nextPromotedSalary / 22))}/dia</strong> (base CLT: {formatCurrency(nextPromotedSalary)}/mês).
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <span className="font-screen text-xs text-slate-300">Próximo Nível:</span>
                      <select
                        value={selectedTargetRole}
                        onChange={(e) => setSelectedTargetRole(e.target.value as Employee['role'])}
                        className="bg-slate-950 border border-slate-700 text-white font-mono text-xs px-2 py-1.5 focus:border-emerald-500"
                      >
                        {eligiblePromotionRoles.map((role) => {
                          const jump = Math.max(1, ALL_ROLES_HIERARCHY.indexOf(role) - currentRoleIdx);
                          const sal = Math.round(employee.salary * Math.pow(1.25, jump));
                          return (
                            <option key={role} value={role}>
                              {getRoleTitle(role)} — {formatCurrency(Math.round(sal / 22))}/dia ({formatCurrency(sal)}/mês)
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <PixelButton
                      variant="secondary"
                      size="sm"
                      onClick={() => setIsPromotionSelectorOpen(true)}
                    >
                      <Award size={12} className="inline mr-1" />
                      Ver Escada Completa de Cargos
                    </PixelButton>
                  </div>

                  <div className="pt-2">
                    <PixelButton
                      variant="success"
                      size="md"
                      onClick={() => onPromote(employee.id, selectedTargetRole, nextPromotedSalary)}
                    >
                      <Award size={14} className="inline mr-1" />
                      Promover para {getRoleTitle(selectedTargetRole)}
                    </PixelButton>
                  </div>
                </>
              )}
            </div>

            {/* Desligamento Contratual */}
            <div className="bg-rose-950/40 border border-rose-900/70 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <UserX size={16} className="text-rose-400" />
                <span className="font-pixel text-[11px] text-rose-300">Rescisão de Contrato CLT</span>
              </div>
              <p className="font-screen text-xs text-rose-200">
                O encerramento do vínculo CLT remove o colaborador imediatamente do quadro.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                <PixelButton
                  variant="warning"
                  size="sm"
                  onClick={() =>
                    onFire(
                      employee.id,
                      'sem_justa_causa',
                      'Reestruturação de quadro operacional sem falta grave.'
                    )
                  }
                >
                  Demitir Sem Justa Causa (Multa 40% + Aviso)
                </PixelButton>

                <PixelButton
                  variant="danger"
                  size="sm"
                  onClick={() =>
                    onFire(
                      employee.id,
                      'justa_causa',
                      'Descumprimento grave de diretrizes corporativas.'
                    )
                  }
                >
                  Demitir Com Justa Causa (Falta Grave)
                </PixelButton>
              </div>
            </div>
          </div>
        )}
      </ModalContent>
    </PixelModal>
  );
};
