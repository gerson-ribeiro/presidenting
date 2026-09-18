import React, { useState } from 'react';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';
import type { Employee, EmployeeDailyTask, DepartmentType } from '@/Shared/Types';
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
} from 'lucide-react';

export interface EmployeeInteractionModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
  onSetDailyTask: (employeeId: string, task: EmployeeDailyTask) => void;
  onTransferDepartment: (employeeId: string, department: DepartmentType) => void;
  onGiveFeedback: (employeeId: string, type: 'praise' | 'reprimand' | 'coffee') => void;
  onPromote: (employeeId: string) => void;
  onFire: (employeeId: string, type: 'justa_causa' | 'sem_justa_causa', reason: string) => void;
}

export const EmployeeInteractionModal: React.FC<EmployeeInteractionModalProps> = ({
  isOpen,
  onClose,
  employee,
  onSetDailyTask,
  onTransferDepartment,
  onGiveFeedback,
  onPromote,
  onFire,
}) => {
  const [activeTab, setActiveTab] = useState<'visao_geral' | 'tarefas' | 'feedbacks' | 'carreira'>('visao_geral');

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

  const availableDepartments: DepartmentType[] = [
    'Producao',
    'Vendas',
    'RH',
    'Financeiro',
    'Juridico',
    'Geral',
  ];

  const nextPromotedSalary = Math.round(employee.salary * 1.25);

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
                      <AlertTriangle className="text-amber-400" size={18} />
                      <span className="font-pixel text-xs text-amber-300">Dar Puxão de Orelha / Reclamar</span>
                    </div>
                    <p className="font-screen text-xs text-slate-300">
                      Chame a atenção por lentidão, procrastinação ou fofoca excessiva.
                    </p>
                    <span className="font-mono text-xs text-amber-400 font-bold block">
                      Efeitos: -10 Moral, -15 Drama (interrompe fofocas e enrolação)
                    </span>
                  </div>
                  <PixelButton variant="warning" size="sm">Admoestar</PixelButton>
                </div>
              </ActionCard>

              {/* Pagar um Café */}
              <ActionCard $variant="primary" onClick={() => onGiveFeedback(employee.id, 'coffee')}>
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Coffee className="text-sky-400" size={18} />
                      <span className="font-pixel text-xs text-sky-300">Pagar um Café Expresso</span>
                    </div>
                    <p className="font-screen text-xs text-slate-300">
                      Ofereça um café expresso cortesia do Presidente para reanimar a energia.
                    </p>
                    <span className="font-mono text-xs text-sky-400 font-bold block">
                      Efeitos: +10 Moral, +15 Energia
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
            {/* Transferir Departamento */}
            <div className="bg-slate-900 border border-slate-800 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <Building size={16} className="text-sky-400" />
                <span className="font-pixel text-[11px] text-white">Transferir de Departamento</span>
              </div>
              <p className="font-screen text-xs text-slate-300">
                Alocar o colaborador em outro departamento altera a equipe produtiva ou comercial.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                {availableDepartments.map((dept) => {
                  const isCurrent = employee.department === dept;
                  return (
                    <button
                      key={dept}
                      disabled={isCurrent}
                      onClick={() => onTransferDepartment(employee.id, dept)}
                      className={`p-2 font-pixel text-[10px] text-left border flex items-center justify-between transition-colors ${
                        isCurrent
                          ? 'border-sky-500 bg-sky-950 text-white cursor-default'
                          : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-sky-400 hover:text-white'
                      }`}
                    >
                      <span>{dept}</span>
                      {isCurrent && <span className="text-[9px] text-sky-300">Atual</span>}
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
                <PixelBadge bg="#059669">+25% Salário</PixelBadge>
              </div>
              <p className="font-screen text-xs text-slate-300">
                Promover o colaborador avança sua hierarquia funcional, concede reconhecimento profissional (+20 Moral) e reajusta o salário para <strong>{formatCurrency(nextPromotedSalary)}</strong>.
              </p>
              <div className="pt-1">
                <PixelButton variant="success" size="md" onClick={() => onPromote(employee.id)}>
                  <Award size={14} className="inline mr-1" />
                  Conceder Promoção de Cargo
                </PixelButton>
              </div>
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
