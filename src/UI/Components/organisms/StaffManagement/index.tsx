import React, { useState } from 'react';
import {
  StaffContainer,
  StaffGrid,
  CandidateList,
  CandidateCard,
} from './style';
import type {
  Employee,
  Workstation,
  DepartmentType,
  DepartmentDelegation,
  DelegationDirective,
} from '@/Shared/Types';
import { EmployeeCard } from '@/UI/Components/molecules/EmployeeCard';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelCard } from '@/UI/Components/atom/PixelCard';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { formatCurrency, getRoleTitle } from '@/Shared/Utils/formatters';
import { UserCheck, UserX, Award, AlertTriangle, ShieldAlert, CheckSquare, Square, MessageSquare } from 'lucide-react';

const LEADER_ROLES = ['coordenador', 'supervisor', 'gerente', 'diretor', 'vice_presidente'];

export interface StaffManagementProps {
  employees: Employee[];
  candidates: Employee[];
  workstations: Workstation[];
  cash: number;
  hasHRDepartment: boolean;
  delegations: Record<DepartmentType, DepartmentDelegation>;
  onHire: (candidateId: string, workstationId: string | null) => void;
  onFire: (employeeId: string, type: 'justa_causa' | 'sem_justa_causa', reason: string) => void;
  onPromote: (employeeId: string) => void;
  onAssignLeader: (department: DepartmentType, leaderId: string | null) => void;
  onToggleDirective: (department: DepartmentType, directive: DelegationDirective) => void;
  onInteract?: (employee: Employee) => void;
}

export const StaffManagement: React.FC<StaffManagementProps> = ({
  employees,
  candidates,
  workstations,
  cash,
  hasHRDepartment,
  delegations,
  onHire,
  onFire,
  onPromote,
  onAssignLeader,
  onToggleDirective,
  onInteract,
}) => {
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [targetDeskId, setTargetDeskId] = useState<string>('');

  const selectedEmployee = employees.find((e) => e.id === selectedEmpId);
  const availableDesks = workstations.filter((w) => !w.assignedEmployeeId && !w.isBroken);
  const isNegativeCash = cash < 0;

  const leaders = employees.filter((e) => LEADER_ROLES.includes(e.role));

  const departments: DepartmentType[] = ['Producao', 'Vendas', 'RH', 'Financeiro', 'Geral'];

  return (
    <StaffContainer>
      {/* Aviso de RH e Saldo */}
      <div className="space-y-2">
        {!hasHRDepartment && (
          <div className="bg-amber-950/70 border border-amber-800 p-3 text-xs flex items-center gap-3">
            <AlertTriangle className="text-amber-400 shrink-0" size={18} />
            <p className="font-screen text-amber-200">
              <strong>Atenção:</strong> Sua empresa ainda não possui um Departamento de RH estruturado. Candidatos têm maior probabilidade de menor qualificação e maior tendência a intrigas.
            </p>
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

      {/* Seção de Delegação de Gestão a Líderes */}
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
                    <span className="font-pixel text-xs text-sky-400">{dept}</span>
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
                    <p className="text-xs font-retro text-slate-500">
                      Nenhum líder alocado para este departamento.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </PixelCard>

      {/* Roster de Colaboradores Atuais */}
      <PixelCard
        title={`Equipe Ativa (${employees.length} colaboradores CLT)`}
        headerAction={
          <span className="font-mono text-xs text-slate-400">
            Folha Mensal: {formatCurrency(employees.reduce((acc, e) => acc + e.salary, 0))}
          </span>
        }
      >
        <StaffGrid>
          {employees.map((emp) => (
            <EmployeeCard
              key={emp.id}
              employee={emp}
              selected={emp.id === selectedEmpId}
              onSelect={() => setSelectedEmpId(emp.id === selectedEmpId ? null : emp.id)}
            />
          ))}
        </StaffGrid>

        {/* Painel de Gestão do Colaborador Selecionado */}
        {selectedEmployee && (
          <div className="mt-4 p-4 bg-slate-900 border-2 border-sky-500 space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h4 className="font-pixel text-xs text-sky-300">
                Gestão Executiva: {selectedEmployee.name} ({getRoleTitle(selectedEmployee.role)})
              </h4>
              <span className="font-mono text-xs text-emerald-400">
                Salário Atual: {formatCurrency(selectedEmployee.salary)}
              </span>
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

      {/* Banco de Talentos / Candidatos para Contratar */}
      <PixelCard title="Banco de Candidatos para Recrutamento">
        <CandidateList>
          {candidates.map((cand) => (
            <CandidateCard key={cand.id}>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-pixel text-xs text-white">{cand.name}</h4>
                  <PixelBadge bg="#1e3a8a">{getRoleTitle(cand.role)}</PixelBadge>
                  <PixelBadge bg="#064e3b">{cand.department}</PixelBadge>
                </div>
                <p className="font-retro text-sm text-slate-300 italic mt-1">"{cand.currentThought}"</p>
                <div className="flex gap-4 text-xs font-mono text-slate-400 mt-1">
                  <span>Pretensão: <strong className="text-emerald-400">{formatCurrency(cand.salary)}</strong></span>
                  <span>Comp: {cand.skills.competence}</span>
                  <span>Lealdade: {cand.skills.loyalty}</span>
                  <span>Drama: {cand.skills.drama}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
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
          ))}
        </CandidateList>
      </PixelCard>
    </StaffContainer>
  );
};
