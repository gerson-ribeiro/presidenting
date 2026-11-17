import React, { useState } from 'react';
import {
  StaffContainer,
  StaffGrid,
  CandidateList,
  CandidateCard,
  TabNav,
  TabBtn,
} from './style';
import type {
  Employee,
  Workstation,
  DepartmentType,
  DepartmentDelegation,
  DelegationDirective,
  WorkshiftSettings,
  BranchOffice,
} from '@/Shared/Types';
import { EXPERIENCE_LABELS } from '@/Shared/Constants/candidatePool';
import { EmployeeCard } from '@/UI/Components/molecules/EmployeeCard';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelCard } from '@/UI/Components/atom/PixelCard';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { WorkshiftConfig } from '@/UI/Components/molecules/WorkshiftConfig';
import { formatCurrency, getRoleTitle } from '@/Shared/Utils/formatters';
import {
  UserCheck,
  UserX,
  Award,
  AlertTriangle,
  ShieldAlert,
  CheckSquare,
  Square,
  MessageSquare,
  RefreshCw,
  Filter,
  Bell,
  Users,
  FileText,
  Briefcase,
  BarChart2,
  Clock,
} from 'lucide-react';

const LEADER_ROLES = ['coordenador', 'supervisor', 'gerente', 'diretor', 'vice_presidente'];

export interface StaffManagementProps {
  employees: Employee[];
  candidates: any[];
  workstations: Workstation[];
  cash: number;
  hasHRDepartment: boolean;
  delegations: Record<DepartmentType, DepartmentDelegation>;
  workshift?: WorkshiftSettings;
  onUpdateWorkshift?: (workshift: WorkshiftSettings) => void;
  notifications?: Array<any>;
  onHire: (candidateId: string, workstationId: string | null) => void;
  onFire: (employeeId: string, type: 'justa_causa' | 'sem_justa_causa', reason: string) => void;
  onPromote: (employeeId: string) => void;
  onAssignLeader: (department: DepartmentType, leaderId: string | null) => void;
  onToggleDirective: (department: DepartmentType, directive: DelegationDirective) => void;
  onInteract?: (employee: Employee) => void;
  onReplenishCandidates?: () => void;
  lastSurveyAverageRating?: number | null;
  onOpenSatisfactionSurvey?: () => void;
  initialTab?: 'equipe' | 'recrutamento' | 'lideranca' | 'clima' | 'expediente';
  managedBranchMap?: Record<string, BranchOffice>;
}

export const StaffManagement: React.FC<StaffManagementProps> = ({
  employees,
  candidates,
  workstations,
  cash,
  hasHRDepartment,
  delegations,
  workshift,
  onUpdateWorkshift,
  notifications,
  onHire,
  onFire,
  onPromote,
  onAssignLeader,
  onToggleDirective,
  onInteract,
  onReplenishCandidates,
  lastSurveyAverageRating,
  onOpenSatisfactionSurvey,
  initialTab,
  managedBranchMap = {},
}) => {
  // Aba padrão: 'recrutamento' se não houver colaboradores contratados, senão 'equipe'
  const [activeTab, setActiveTab] = useState<'equipe' | 'recrutamento' | 'lideranca' | 'clima' | 'expediente'>(
    initialTab || (employees.length === 0 ? 'recrutamento' : 'equipe')
  );

  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [targetDeskId, setTargetDeskId] = useState<string>('');

  // Filtros de candidatos CLT
  const [candidateRoleFilter, setCandidateRoleFilter] = useState<string>('all');
  const [candidateExpFilter, setCandidateExpFilter] = useState<string>('all');
  const [candidateDeptFilter, setCandidateDeptFilter] = useState<string>('all');

  const selectedEmployee = employees.find((e) => e.id === selectedEmpId);
  const availableDesks = workstations.filter((w) => !w.assignedEmployeeId && !w.isBroken);
  const isNegativeCash = cash < 0;

  const filteredCandidates = candidates.filter((cand) => {
    if (candidateRoleFilter !== 'all' && cand.role !== candidateRoleFilter) return false;
    if (candidateExpFilter !== 'all' && cand.experienceLevel !== candidateExpFilter) return false;
    if (candidateDeptFilter !== 'all' && cand.department !== candidateDeptFilter) return false;
    return true;
  });

  const leaders = employees.filter((e) => LEADER_ROLES.includes(e.role));

  const departments: DepartmentType[] = [
    'Producao',
    'Vendas',
    'RH',
    'Financeiro',
    'Juridico',
    'TI',
    'Geral',
  ];

  const hrCount = employees.filter((e) => e.department === 'RH' && e.status !== 'absent').length;
  const dailySalariesTotal = employees.reduce((acc, e) => acc + Math.round(e.salary / 22), 0);

  return (
    <StaffContainer>
      {/* Aviso de RH e Saldo */}
      <div className="space-y-2">
        {!hasHRDepartment ? (
          <div className="bg-amber-950/70 border border-amber-800 p-3 text-xs flex items-center gap-3">
            <AlertTriangle className="text-amber-400 shrink-0" size={18} />
            <p className="font-screen text-amber-200">
              <strong>Atenção:</strong> Sua empresa ainda não possui colaboradores alocados no Departamento de RH. Contrate ou transfira colaboradores para o setor de RH para qualificar o recrutamento e mitigar intrigas.
            </p>
          </div>
        ) : (
          <div className="bg-emerald-950/60 border border-emerald-800 p-2.5 text-xs flex items-center justify-between gap-2">
            <span className="font-pixel text-[11px] text-emerald-300 flex items-center gap-1.5">
              ✅ Departamento de RH Ativo ({hrCount} colaborador{hrCount !== 1 ? 'es' : ''})
            </span>
          </div>
        )}

        {isNegativeCash && (
          <div className="bg-rose-950 border border-rose-800 p-3 text-xs flex items-center gap-3">
            <ShieldAlert className="text-rose-400 shrink-0" size={18} />
            <p className="font-screen text-rose-200">
              <strong>Trava Financeira:</strong> Saldo de caixa negativo! A legislação e as regras corporativas impedem novas contratações enquanto a conta estiver no vermelho.
            </p>
          </div>
        )}
      </div>

      {/* Navegação por Abas em Estilo Retrô Pixel Art */}
      <TabNav>
        <TabBtn
          type="button"
          $active={activeTab === 'equipe'}
          onClick={() => setActiveTab('equipe')}
        >
          <Users size={14} /> 👥 Equipe Ativa ({employees.length})
        </TabBtn>

        <TabBtn
          type="button"
          $active={activeTab === 'recrutamento'}
          onClick={() => setActiveTab('recrutamento')}
        >
          <FileText size={14} /> 📄 Recrutamento & Currículos ({candidates.length})
        </TabBtn>

        <TabBtn
          type="button"
          $active={activeTab === 'lideranca'}
          onClick={() => setActiveTab('lideranca')}
        >
          <Briefcase size={14} /> 👔 Liderança & Delegação ({leaders.length})
        </TabBtn>

        <TabBtn
          type="button"
          $active={activeTab === 'clima'}
          onClick={() => setActiveTab('clima')}
        >
          <BarChart2 size={14} /> 📊 Clima & Cultura
        </TabBtn>

        <TabBtn
          type="button"
          $active={activeTab === 'expediente'}
          onClick={() => setActiveTab('expediente')}
        >
          <Clock size={14} /> ⏰ Expediente & Diário
        </TabBtn>
      </TabNav>

      {/* ABA 1: EQUIPE ATIVA */}
      {activeTab === 'equipe' && (
        <PixelCard
          title={`Equipe Ativa (${employees.length} colaboradores CLT)`}
          headerAction={
            <div className="flex flex-col md:flex-row md:items-center gap-2 font-mono text-xs">
              <span className="text-emerald-400 font-bold">
                Diária Total da Equipe: {formatCurrency(dailySalariesTotal)}/dia
              </span>
              <span className="text-slate-400">
                (Folha Mensal: {formatCurrency(employees.reduce((acc, e) => acc + e.salary, 0))})
              </span>
            </div>
          }
        >
          {employees.length === 0 ? (
            <div className="p-8 text-center text-slate-400 font-retro border border-dashed border-slate-800">
              Nenhum colaborador contratado ainda. Acesse a aba &ldquo;📄 Recrutamento & Currículos&rdquo; para admitir talentos CLT!
            </div>
          ) : (
            <StaffGrid>
              {employees.map((emp) => {
                const managedBranch = managedBranchMap[emp.id];
                return (
                  <EmployeeCard
                    key={emp.id}
                    employee={emp}
                    selected={emp.id === selectedEmpId}
                    branchLabel={managedBranch ? `📍 ${managedBranch.name} (${managedBranch.city})` : undefined}
                    onSelect={() => setSelectedEmpId(emp.id === selectedEmpId ? null : emp.id)}
                  />
                );
              })}
            </StaffGrid>
          )}

          {/* Painel de Gestão do Colaborador Selecionado */}
          {selectedEmployee && (
            <div className="mt-4 p-4 bg-slate-900 border-2 border-sky-500 space-y-3">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <h4 className="font-pixel text-xs text-sky-300">
                  Gestão Executiva: {selectedEmployee.name} ({getRoleTitle(selectedEmployee.role)})
                </h4>
                <div className="text-right font-mono text-xs">
                  <span className="text-emerald-400 block font-bold">
                    Diária CLT: {formatCurrency(Math.round(selectedEmployee.salary / 22))}/dia
                  </span>
                  <span className="text-slate-400 text-[10px]">
                    (Base Mensal: {formatCurrency(selectedEmployee.salary)})
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-mono">
                <div className="bg-slate-950 p-2">
                  <span className="text-slate-400">Competência:</span>
                  <p className="font-bold text-sky-400">{selectedEmployee.skills.competence}/100</p>
                </div>
                <div className="bg-slate-950 p-2">
                  <span className="text-slate-400">Lealdade:</span>
                  <p className="font-bold text-emerald-400">{selectedEmployee.skills.loyalty}/100</p>
                </div>
                <div className="bg-slate-950 p-2">
                  <span className="text-slate-400">Tendência a Fofoca/Drama:</span>
                  <p className="font-bold text-amber-400">{selectedEmployee.skills.drama}/100</p>
                </div>
                <div className="bg-slate-950 p-2">
                  <span className="text-slate-400">Iniciativa Própria:</span>
                  <p className="font-bold text-purple-400">{selectedEmployee.skills.initiative}/100</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {onInteract && (
                  <PixelButton
                    variant="secondary"
                    onClick={() => onInteract(selectedEmployee)}
                  >
                    <MessageSquare size={12} />
                    Interagir / Diretrizes
                  </PixelButton>
                )}

                <PixelButton
                  variant="primary"
                  onClick={() => onPromote(selectedEmployee.id)}
                >
                  <Award size={12} />
                  Promover de Cargo (+20% Salário)
                </PixelButton>

                <PixelButton
                  variant="warning"
                  onClick={() =>
                    onFire(
                      selectedEmployee.id,
                      'sem_justa_causa',
                      'Ajuste de quadro de colaboradores sem falta grave.'
                    )
                  }
                >
                  <UserX size={12} />
                  Demissão Sem Justa Causa (CLT + Multa Rescisória)
                </PixelButton>

                <PixelButton
                  variant="danger"
                  onClick={() =>
                    onFire(
                      selectedEmployee.id,
                      'justa_causa',
                      'Falta grave / Desídia comprovada em processo interno.'
                    )
                  }
                >
                  <UserX size={12} />
                  Demissão Por Justa Causa (Risco de Processo!)
                </PixelButton>
              </div>
            </div>
          )}
        </PixelCard>
      )}

      {/* ABA 2: RECRUTAMENTO & CURRÍCULOS */}
      {activeTab === 'recrutamento' && (
        <PixelCard
          title="Banco de Candidatos para Recrutamento (CLT)"
          headerAction={
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-sky-400">
                {filteredCandidates.length} de {candidates.length} currículos
              </span>
              {onReplenishCandidates && (
                <PixelButton
                  variant="secondary"
                  size="sm"
                  onClick={onReplenishCandidates}
                  title="Buscar novos currículos no mercado"
                >
                  <RefreshCw size={12} className="inline mr-1" />
                  Novos Currículos
                </PixelButton>
              )}
            </div>
          }
        >
          {/* Barra de Filtros de Recrutamento */}
          <div className="bg-slate-950 p-2.5 border border-slate-800 mb-3 flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 text-slate-400 font-pixel text-[10px]">
              <Filter size={12} className="text-sky-400" />
              FILTRAR:
            </div>

            {/* Filtro de Cargo */}
            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-[11px]">Cargo:</span>
              <select
                value={candidateRoleFilter}
                onChange={(e) => setCandidateRoleFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white font-mono text-xs px-2 py-1"
              >
                <option value="all">Todos os Cargos</option>
                <option value="estagiario">Estagiário</option>
                <option value="auxiliar">Auxiliar</option>
                <option value="assistente">Assistente</option>
                <option value="analista">Analista</option>
                <option value="coordenador">Coordenador</option>
                <option value="supervisor">Supervisor</option>
                <option value="gerente">Gerente</option>
                <option value="diretor">Diretor</option>
                <option value="vice_presidente">Vice-Presidente</option>
              </select>
            </div>

            {/* Filtro de Nível de Experiência */}
            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-[11px]">Experiência:</span>
              <select
                value={candidateExpFilter}
                onChange={(e) => setCandidateExpFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white font-mono text-xs px-2 py-1"
              >
                <option value="all">Todas as Experiências</option>
                <option value="estagiario">Estágio</option>
                <option value="junior">Júnior</option>
                <option value="pleno">Pleno</option>
                <option value="senior">Sênior</option>
                <option value="especialista">Especialista / Liderança</option>
              </select>
            </div>

            {/* Filtro de Departamento */}
            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-[11px]">Setor:</span>
              <select
                value={candidateDeptFilter}
                onChange={(e) => setCandidateDeptFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white font-mono text-xs px-2 py-1"
              >
                <option value="all">Todos os Setores</option>
                <option value="Producao">Produção</option>
                <option value="Vendas">Vendas</option>
                <option value="RH">RH</option>
                <option value="Financeiro">Financeiro</option>
                <option value="Geral">Geral</option>
                <option value="Juridico">Jurídico</option>
                <option value="TI">TI & Tecnologia</option>
              </select>
            </div>

            {(candidateRoleFilter !== 'all' || candidateExpFilter !== 'all' || candidateDeptFilter !== 'all') && (
              <button
                onClick={() => {
                  setCandidateRoleFilter('all');
                  setCandidateExpFilter('all');
                  setCandidateDeptFilter('all');
                }}
                className="text-xs text-sky-400 hover:text-sky-300 underline font-screen cursor-pointer ml-auto"
              >
                Limpar filtros
              </button>
            )}
          </div>

          {/* Lista de Candidatos */}
          {filteredCandidates.length === 0 ? (
            <div className="p-8 text-center text-slate-400 font-retro border border-dashed border-slate-800">
              Nenhum candidato encontrado com os filtros selecionados. Tente ajustar os filtros ou clique em &ldquo;Novos Currículos&rdquo;.
            </div>
          ) : (
            <CandidateList>
              {filteredCandidates.map((cand) => {
                const expConfig = cand.experienceLevel ? EXPERIENCE_LABELS[cand.experienceLevel as keyof typeof EXPERIENCE_LABELS] : null;
                const dailyRate = Math.round(cand.salary / 22);

                return (
                  <CandidateCard key={cand.id}>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-pixel text-xs text-white">{cand.name}</h4>
                        <PixelBadge bg="#1e3a8a">{getRoleTitle(cand.role)}</PixelBadge>
                        {expConfig && <PixelBadge bg={expConfig.badgeColor}>{expConfig.label}</PixelBadge>}
                        <PixelBadge bg="#064e3b">{cand.department}</PixelBadge>
                      </div>

                      <p className="font-retro text-sm text-slate-300 italic mt-0.5">&ldquo;{cand.currentThought}&rdquo;</p>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono text-slate-400 mt-1">
                        <span>
                          Diária CLT:{' '}
                          <strong className="text-emerald-400">{formatCurrency(dailyRate)}/dia</strong>{' '}
                          <span className="text-amber-300 font-bold">({formatCurrency(dailyRate)}/dia)</span>{' '}
                          <span className="text-slate-400">({formatCurrency(cand.salary)}/mês)</span>
                        </span>
                        <span>Comp: <strong className="text-sky-300">{cand.skills.competence}</strong></span>
                        <span>Lealdade: <strong className="text-emerald-300">{cand.skills.loyalty}</strong></span>
                        <span>Drama: <strong className="text-rose-300">{cand.skills.drama}</strong></span>
                        <span>Iniciativa: <strong className="text-purple-300">{cand.skills.initiative}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={selectedCandidateId === cand.id ? targetDeskId : ''}
                        onChange={(e) => {
                          setSelectedCandidateId(cand.id);
                          setTargetDeskId(e.target.value);
                        }}
                        className="bg-slate-900 border border-slate-700 text-xs font-mono text-white p-2"
                      >
                        <option value="">Selecione a Mesa...</option>
                        {availableDesks.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.roomName})
                          </option>
                        ))}
                      </select>

                      <PixelButton
                        variant="success"
                        disabled={isNegativeCash || !targetDeskId || selectedCandidateId !== cand.id}
                        onClick={() => {
                          onHire(cand.id, targetDeskId);
                          setTargetDeskId('');
                          setSelectedCandidateId(null);
                        }}
                      >
                        <UserCheck size={12} />
                        Contratar CLT
                      </PixelButton>
                    </div>
                  </CandidateCard>
                );
              })}
            </CandidateList>
          )}
        </PixelCard>
      )}

      {/* ABA 3: LIDERANÇA & DELEGAÇÃO */}
      {activeTab === 'lideranca' && (
        <PixelCard
          title="Liderança & Delegação de Diretrizes"
          headerAction={
            <span className="font-mono text-xs text-sky-400">
              {leaders.length} líderes disponíveis (Coord. a VP)
            </span>
          }
        >
          <div className="space-y-4">
            <p className="font-screen text-xs text-slate-300">
              Designar colaboradores de liderança para os departamentos permite a execução autônoma de compras de insumos, cuidados com bem-estar e redução de quebra de equipamentos.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {departments.map((dept) => {
                const delegation = delegations[dept];
                const assignedLeader = employees.find((e) => e.id === delegation?.assignedLeaderId);

                return (
                  <div key={dept} className="bg-slate-950 border border-slate-700 p-3 space-y-2">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-1">
                      <span className="font-screen font-bold text-xs text-sky-300 uppercase">{dept}</span>
                      <select
                        value={delegation?.assignedLeaderId || ''}
                        onChange={(e) => onAssignLeader(dept, e.target.value || null)}
                        className="bg-slate-900 border border-slate-700 text-xs font-mono text-white p-1"
                      >
                        <option value="">Sem Líder Designado</option>
                        {leaders.map((ldr) => (
                          <option key={ldr.id} value={ldr.id}>
                            {ldr.name} ({getRoleTitle(ldr.role)})
                          </option>
                        ))}
                      </select>
                    </div>

                    {assignedLeader ? (
                      <div className="space-y-1">
                        <div className="text-xs font-mono text-emerald-400 flex justify-between">
                          <span>Líder: {assignedLeader.name}</span>
                          <span>Comp: {assignedLeader.skills.competence}% | Leal: {assignedLeader.skills.loyalty}%</span>
                        </div>

                        <div className="pt-2 space-y-1 text-xs font-mono">
                          <span className="text-slate-400 text-[10px] uppercase">Diretrizes Delegadas:</span>

                          <div
                            className="flex items-center gap-2 text-slate-200 cursor-pointer hover:text-sky-300"
                            onClick={() => onToggleDirective(dept, 'auto_restock')}
                          >
                            {delegation.activeDirectives.includes('auto_restock') ? (
                              <CheckSquare size={14} className="text-emerald-400" />
                            ) : (
                              <Square size={14} className="text-slate-500" />
                            )}
                            <span>Auto-reposição de estoque (se &lt; 10 un)</span>
                          </div>

                          <div
                            className="flex items-center gap-2 text-slate-200 cursor-pointer hover:text-sky-300"
                            onClick={() => onToggleDirective(dept, 'wellness_breaks')}
                          >
                            {delegation.activeDirectives.includes('wellness_breaks') ? (
                              <CheckSquare size={14} className="text-emerald-400" />
                            ) : (
                              <Square size={14} className="text-slate-500" />
                            )}
                            <span>Pausas de bem-estar para exaustos</span>
                          </div>

                          <div
                            className="flex items-center gap-2 text-slate-200 cursor-pointer hover:text-sky-300"
                            onClick={() => onToggleDirective(dept, 'error_supervision')}
                          >
                            {delegation.activeDirectives.includes('error_supervision') ? (
                              <CheckSquare size={14} className="text-emerald-400" />
                            ) : (
                              <Square size={14} className="text-slate-500" />
                            )}
                            <span>Supervisão e prevenção de quebras</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs font-screen text-slate-400 italic">
                        Nenhum líder alocado para este departamento.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </PixelCard>
      )}

      {/* ABA 4: CLIMA & CULTURA ORGANIZACIONAL */}
      {activeTab === 'clima' && (
        <div className="bg-slate-900 border-2 border-purple-800/80 p-5 space-y-4 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-950 border border-purple-600 flex items-center justify-center text-purple-300 shrink-0">
              <MessageSquare size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-pixel text-sm text-purple-300">
                  Pesquisa de Clima Organizacional & Satisfação Interna
                </span>
                {lastSurveyAverageRating !== undefined && lastSurveyAverageRating !== null && (
                  <PixelBadge bg={lastSurveyAverageRating < 5 ? '#be123c' : lastSurveyAverageRating >= 7.5 ? '#059669' : '#d97706'}>
                    Nota Média: {lastSurveyAverageRating.toFixed(1)}/10
                  </PixelBadge>
                )}
              </div>
              <p className="font-screen text-xs text-slate-400 mt-1">
                Avalie as queixas sinceras da equipe (equipamentos, ar-condicionado, café, salários e liderança) ou pratique ações de gestão com impacto no clima.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 flex justify-between items-center flex-wrap gap-2">
            <span className="font-screen text-xs text-slate-400">
              {employees.length === 0
                ? 'Nenhum funcionário na empresa para responder à pesquisa.'
                : `Equipe atual: ${employees.length} colaboradores aptos a opinar.`}
            </span>

            {onOpenSatisfactionSurvey && (
              <PixelButton
                variant="primary"
                size="md"
                onClick={onOpenSatisfactionSurvey}
              >
                📋 Abrir Pesquisa de Satisfação
              </PixelButton>
            )}
          </div>
        </div>
      )}

      {/* ABA 5: EXPEDIENTE & DIÁRIO DE OCORRÊNCIAS */}
      {activeTab === 'expediente' && (
        <div className="space-y-4">
          {workshift && onUpdateWorkshift && (
            <WorkshiftConfig
              workshift={workshift}
              onUpdateWorkshift={onUpdateWorkshift}
            />
          )}

          {notifications && notifications.length > 0 && (
            <div className="bg-slate-950 border border-slate-800 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-pixel text-amber-400 border-b border-slate-800 pb-2">
                <Bell size={14} className="text-amber-400" />
                Diário de Ocorrências e Notificações de RH
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {notifications.map((notif: any) => (
                  <div
                    key={notif.id}
                    className={`p-2.5 font-screen text-xs border flex items-start gap-2 ${
                      notif.type === 'danger'
                        ? 'bg-rose-950/40 border-rose-800 text-rose-300'
                        : notif.type === 'warning'
                        ? 'bg-amber-950/40 border-amber-800 text-amber-300'
                        : notif.type === 'success'
                        ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span>
                      <strong>[Dia {notif.time?.day} - {notif.time?.hour}:00]</strong> {notif.title}: {notif.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </StaffContainer>
  );
};
