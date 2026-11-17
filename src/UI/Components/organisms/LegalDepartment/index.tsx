import React, { useState } from 'react';
import { LegalContainer, LawsuitCard } from './style';
import type { Lawsuit, Employee } from '@/Shared/Types';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelCard } from '@/UI/Components/atom/PixelCard';
import { CLAIM_CATEGORY_CATALOG } from '@/Shared/Constants/lawsuitCatalog';
import { Scale, Gavel, CheckCircle2, AlertTriangle, FileText, Handshake } from 'lucide-react';

export interface LegalDepartmentProps {
  lawsuits: Lawsuit[];
  employees: Employee[];
  cash: number;
  onAssignLawyer: (lawsuitId: string, lawyerId: string, lawyerType?: 'internal' | 'external' | 'president') => void;
  onSimulateHearing: (lawsuitId: string) => void;
  onOpenCourtHearing?: (lawsuitId: string) => void;
}

export const LegalDepartment: React.FC<LegalDepartmentProps> = ({
  lawsuits,
  employees,
  cash: _cash,
  onAssignLawyer,
  onSimulateHearing,
  onOpenCourtHearing,
}) => {
  const [selectedLawyer, setSelectedLawyer] = useState<Record<string, string>>({});

  const pendingCount = lawsuits.filter((l) => l.status === 'pending' || l.status === 'hearing').length;
  const totalClaimed = lawsuits
    .filter((l) => l.status === 'pending' || l.status === 'hearing')
    .reduce((acc, l) => acc + l.claimedAmount, 0);
  const totalPaid = lawsuits
    .filter((l) => l.verdict?.indemnificationPaid)
    .reduce((acc, l) => acc + (l.verdict?.indemnificationPaid || 0), 0);

  const handleDesignateDefense = (lawsuitId: string) => {
    const rawVal = selectedLawyer[lawsuitId];
    if (!rawVal) return;

    if (rawVal === 'external') {
      onAssignLawyer(lawsuitId, 'external', 'external');
    } else if (rawVal === 'president') {
      onAssignLawyer(lawsuitId, 'president', 'president');
    } else {
      onAssignLawyer(lawsuitId, rawVal, 'internal');
    }
  };

  return (
    <LegalContainer>
      {/* Header com Contexto Trabalhista */}
      <div className="bg-slate-900 border border-slate-700 p-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
          <div>
            <h2 className="font-pixel text-xs text-amber-400 flex items-center gap-2">
              <Scale size={16} />
              Contencioso Trabalhista & Tribunal Regional do Trabalho (TRT Pixel)
            </h2>
            <p className="font-screen text-xs text-slate-400 mt-1">
              Colaboradores demitidos ou desligados podem acionar a empresa na Justiça do Trabalho. Designe sua defesa e participe das audiências para negociar acordos ou produzir provas perante o Juiz IA.
            </p>
          </div>
        </div>

        {/* Mini Painel de Métricas do Passivo Trabalhista */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800">
          <div className="bg-slate-950 p-2.5 border border-slate-800">
            <span className="font-screen text-[10px] text-slate-400 block">Processos em Andamento:</span>
            <span className="font-mono text-sm text-amber-400 font-bold">{pendingCount} ações ativas</span>
          </div>
          <div className="bg-slate-950 p-2.5 border border-slate-800">
            <span className="font-screen text-[10px] text-slate-400 block">Passivo Estimado em Risco:</span>
            <span className="font-mono text-sm text-rose-400 font-bold">{formatCurrency(totalClaimed)}</span>
          </div>
          <div className="bg-slate-950 p-2.5 border border-slate-800">
            <span className="font-screen text-[10px] text-slate-400 block">Indenizações / Acordos Pagos:</span>
            <span className="font-mono text-sm text-slate-300 font-bold">{formatCurrency(totalPaid)}</span>
          </div>
        </div>
      </div>

      {lawsuits.length === 0 ? (
        <PixelCard>
          <div className="p-8 text-center text-slate-400 font-screen text-xs space-y-2">
            <CheckCircle2 className="mx-auto text-emerald-400" size={32} />
            <p>Nenhum litígio ou processo trabalhista ativo no momento.</p>
            <p className="text-slate-500 font-retro text-sm">
              Mantenha o moral alto, forneça estações adequadas e observe a CLT para evitar contenciosos judiciais.
            </p>
          </div>
        </PixelCard>
      ) : (
        <div className="space-y-4">
          {lawsuits.map((lawsuit) => {
            const claimInfo = lawsuit.claimCategory
              ? CLAIM_CATEGORY_CATALOG[lawsuit.claimCategory]
              : CLAIM_CATEGORY_CATALOG.horas_extras;

            return (
              <LawsuitCard key={lawsuit.id} $status={lawsuit.status}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <h3 className="font-pixel text-xs text-white flex items-center gap-2">
                      <Gavel size={14} className="text-amber-400" />
                      Processo TRT: {lawsuit.employeeName}
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-screen text-[10px] text-amber-300">
                        {claimInfo.title}
                      </span>
                      <span className="text-slate-600 text-[10px]">•</span>
                      <span className="font-screen text-[10px] text-slate-400">
                        Dispensa: {lawsuit.dismissalType.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <PixelBadge bg={claimInfo.badgeColor}>{claimInfo.badgeLabel}</PixelBadge>
                    <PixelBadge
                      bg={
                        lawsuit.status === 'pending'
                          ? '#78350f'
                          : lawsuit.status === 'hearing'
                          ? '#1e3a8a'
                          : lawsuit.status === 'settled'
                          ? '#064e3b'
                          : '#334155'
                      }
                    >
                      {lawsuit.status === 'verdict_given'
                        ? 'JULGADO'
                        : lawsuit.status === 'settled'
                        ? 'ACORDO FIRMADO'
                        : lawsuit.status === 'hearing'
                        ? 'PRONTO P/ AUDIÊNCIA'
                        : 'AGUARDANDO DEFESA'}
                    </PixelBadge>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 text-xs font-mono border-l-2 border-amber-500 space-y-1">
                  <p className="text-slate-300">
                    <strong>Petição do Reclamante:</strong> "{lawsuit.reason}"
                  </p>
                  <div className="flex flex-wrap justify-between items-center gap-2 pt-1 border-t border-slate-900">
                    <span className="text-rose-400 font-bold">
                      Valor Pleiteado na Ação: {formatCurrency(lawsuit.claimedAmount)}
                    </span>
                    {claimInfo.riskOfReinstatement > 0 && (
                      <span className="text-amber-400 text-[10px] flex items-center gap-1 font-screen">
                        <AlertTriangle size={12} />
                        Risco de Reintegração Obrigatória ao Trabalho!
                      </span>
                    )}
                  </div>
                </div>

                {/* Bloco 1: Seleção de Defesa */}
                {lawsuit.status === 'pending' && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-slate-800">
                    <select
                      value={selectedLawyer[lawsuit.id] || ''}
                      onChange={(e) =>
                        setSelectedLawyer({ ...selectedLawyer, [lawsuit.id]: e.target.value })
                      }
                      className="bg-slate-900 border border-slate-700 text-xs font-mono text-white p-2 flex-1"
                    >
                      <option value="">Designar Advogado / Linha de Defesa...</option>
                      <option value="external">
                        Contratar Escritório de Advocacia Externo (Honorários: B$ 1.200)
                      </option>
                      <option value="president">
                        O Próprio Presidente (Defesa Pessoal - Sem Custo, Risco Alto)
                      </option>
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.role} - Depto {emp.department} - Competência {emp.skills.competence})
                        </option>
                      ))}
                    </select>

                    <PixelButton
                      variant="primary"
                      disabled={!selectedLawyer[lawsuit.id]}
                      onClick={() => handleDesignateDefense(lawsuit.id)}
                    >
                      Designar Defesa
                    </PixelButton>
                  </div>
                )}

                {/* Bloco 2: Ação Pronta para Audiência */}
                {lawsuit.status === 'hearing' && (
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pt-2 border-t border-slate-800">
                    <span className="font-screen text-xs text-sky-300 flex items-center gap-1.5">
                      <FileText size={14} className="text-sky-400" />
                      Defesa autuada nos autos. Audiência de Instrução e Julgamento aguardando início.
                    </span>
                    <div className="flex gap-2">
                      <PixelButton
                        variant="warning"
                        onClick={() => {
                          if (onOpenCourtHearing) {
                            onOpenCourtHearing(lawsuit.id);
                          } else {
                            onSimulateHearing(lawsuit.id);
                          }
                        }}
                      >
                        <Gavel size={12} />
                        ⚖️ Abrir Audiência TRT (Juiz IA)
                      </PixelButton>
                    </div>
                  </div>
                )}

                {/* Bloco 3: Acordo Homologado */}
                {lawsuit.status === 'settled' && lawsuit.verdict && (
                  <div className="bg-slate-900 border border-emerald-700/60 p-3 space-y-1 mt-2">
                    <h4 className="font-pixel text-[11px] text-emerald-400 flex items-center gap-1.5">
                      <Handshake size={14} />
                      Termo de Conciliação Homologado (Acordo Judicial):
                    </h4>
                    <p className="font-retro text-sm text-slate-200 italic">
                      "{lawsuit.verdict.judgeNotes}"
                    </p>
                    <div className="text-xs font-mono pt-1 text-slate-400">
                      Valor Quitado no Acordo:{' '}
                      <strong className="text-emerald-400">
                        {formatCurrency(lawsuit.verdict.indemnificationPaid)}
                      </strong>
                    </div>
                  </div>
                )}

                {/* Bloco 4: Sentença Proferida */}
                {lawsuit.status === 'verdict_given' && lawsuit.verdict && (
                  <div className="bg-slate-900 border border-slate-700 p-3 space-y-2 mt-2">
                    <h4 className="font-pixel text-[11px] text-amber-300 flex items-center gap-1.5">
                      <Gavel size={14} />
                      Sentença do Juiz do Trabalho (IA):
                    </h4>
                    <p className="font-retro text-sm text-slate-200 italic">
                      "{lawsuit.verdict.judgeNotes}"
                    </p>
                    <div className="flex justify-between text-xs font-mono pt-2 border-t border-slate-800">
                      <span className="text-slate-400">
                        Indenização / Custas Arbitradas:{' '}
                        <strong className={lawsuit.verdict.indemnificationPaid === 0 ? 'text-emerald-400' : 'text-rose-400'}>
                          {formatCurrency(lawsuit.verdict.indemnificationPaid)}
                        </strong>
                      </span>
                      <span className="text-slate-400">
                        Reintegração Obrigatória:{' '}
                        <strong className={lawsuit.verdict.reinstated ? 'text-rose-400' : 'text-emerald-400'}>
                          {lawsuit.verdict.reinstated ? 'SIM (DETERMINADA)' : 'NÃO (VÍNCULO EXTINTO)'}
                        </strong>
                      </span>
                    </div>
                  </div>
                )}
              </LawsuitCard>
            );
          })}
        </div>
      )}
    </LegalContainer>
  );
};
