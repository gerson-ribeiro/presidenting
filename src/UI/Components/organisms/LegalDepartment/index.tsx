import React, { useState } from 'react';
import { LegalContainer, LawsuitCard } from './style';
import type { Lawsuit, Employee } from '@/Shared/Types';
import { formatCurrency } from '@/Shared/Utils/formatters';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelCard } from '@/UI/Components/atom/PixelCard';
import { Scale, Gavel, CheckCircle2 } from 'lucide-react';

export interface LegalDepartmentProps {
  lawsuits: Lawsuit[];
  employees: Employee[];
  cash: number;
  onAssignLawyer: (lawsuitId: string, lawyerId: string) => void;
  onSimulateHearing: (lawsuitId: string) => void;
}

export const LegalDepartment: React.FC<LegalDepartmentProps> = ({
  lawsuits,
  employees,
  cash: _cash,
  onAssignLawyer,
  onSimulateHearing,
}) => {
  const [selectedLawyer, setSelectedLawyer] = useState<Record<string, string>>({});

  return (
    <LegalContainer>
      <div className="bg-slate-900 border border-slate-700 p-4">
        <h2 className="font-pixel text-xs text-amber-400 flex items-center gap-2">
          <Scale size={16} />
          Contencioso Trabalhista & Tribunal CLT (Juiz IA)
        </h2>
        <p className="font-screen text-xs text-slate-400 mt-1">
          Colaboradores demitidos por justa causa ou sem ela podem ingressar com reclamatória trabalhista. Você deve designar um advogado interno ou defensor legal para elaborar a contestação. A Inteligência Artificial do Juiz analisará os autos e proferirá a sentença (indenização ou reintegração forçada).
        </p>
      </div>

      {lawsuits.length === 0 ? (
        <PixelCard>
          <div className="p-8 text-center text-slate-400 font-screen text-xs space-y-2">
            <CheckCircle2 className="mx-auto text-emerald-400" size={32} />
            <p>Nenhum litígio ou processo trabalhista ativo no momento.</p>
            <p className="text-slate-500 font-retro text-sm">
              Mantenha o moral alto e observe as regras da CLT para evitar contenciosos.
            </p>
          </div>
        </PixelCard>
      ) : (
        <div className="space-y-4">
          {lawsuits.map((lawsuit) => (
            <LawsuitCard key={lawsuit.id} $status={lawsuit.status}>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-pixel text-xs text-white flex items-center gap-2">
                    <Gavel size={14} className="text-amber-400" />
                    Processo TRT: {lawsuit.employeeName}
                  </h3>
                  <span className="font-screen text-[10px] text-slate-400">
                    Tipo de Dispensa: {lawsuit.dismissalType.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <PixelBadge
                  bg={
                    lawsuit.status === 'pending'
                      ? '#78350f'
                      : lawsuit.status === 'hearing'
                      ? '#1e3a8a'
                      : '#334155'
                  }
                >
                  {lawsuit.status === 'verdict_given' ? 'JULGADO' : lawsuit.status.toUpperCase()}
                </PixelBadge>
              </div>

              <div className="bg-slate-950 p-3 text-xs font-mono border-l-2 border-amber-500 space-y-1">
                <p className="text-slate-300">
                  <strong>Alegação da Reclamatória:</strong> "{lawsuit.reason}"
                </p>
                <p className="text-rose-400 font-bold">
                  Valor Pleiteado na Causa: {formatCurrency(lawsuit.claimedAmount)}
                </p>
              </div>

              {lawsuit.status === 'pending' && (
                <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                  <select
                    value={selectedLawyer[lawsuit.id] || ''}
                    onChange={(e) =>
                      setSelectedLawyer({ ...selectedLawyer, [lawsuit.id]: e.target.value })
                    }
                    className="bg-slate-900 border border-slate-700 text-xs font-mono text-white p-2 flex-1"
                  >
                    <option value="">Designar Advogado / Defensor Legal...</option>
                    <option value="external">Contratar Escritório Externo (R$ 1.200 de honorários)</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} ({emp.role} - Competência {emp.skills.competence})
                      </option>
                    ))}
                  </select>

                  <PixelButton
                    variant="primary"
                    disabled={!selectedLawyer[lawsuit.id]}
                    onClick={() => onAssignLawyer(lawsuit.id, selectedLawyer[lawsuit.id])}
                  >
                    Designar Defesa
                  </PixelButton>
                </div>
              )}

              {lawsuit.status === 'hearing' && (
                <div className="flex justify-between items-center pt-2 border-t border-slate-800">
                  <span className="font-screen text-xs text-sky-300">
                    Defesa apresentada nos autos. Aguardando julgamento pelo Juiz IA.
                  </span>
                  <PixelButton
                    variant="warning"
                    onClick={() => onSimulateHearing(lawsuit.id)}
                  >
                    <Gavel size={12} />
                    Realizar Audiência com Juiz IA
                  </PixelButton>
                </div>
              )}

              {lawsuit.status === 'verdict_given' && lawsuit.verdict && (
                <div className="bg-slate-900 border border-slate-700 p-3 space-y-2 mt-2">
                  <h4 className="font-pixel text-[11px] text-amber-300">
                    Sentença do Juiz do Trabalho (IA):
                  </h4>
                  <p className="font-retro text-sm text-slate-200 italic">
                    "{lawsuit.verdict.judgeNotes}"
                  </p>
                  <div className="flex justify-between text-xs font-mono pt-2 border-t border-slate-800">
                    <span className="text-slate-400">
                      Indenização Arbitrada:{' '}
                      <strong className="text-rose-400">
                        {formatCurrency(lawsuit.verdict.indemnificationPaid)}
                      </strong>
                    </span>
                    <span className="text-slate-400">
                      Reintegração Obrigatória:{' '}
                      <strong className={lawsuit.verdict.reinstated ? 'text-amber-400' : 'text-emerald-400'}>
                        {lawsuit.verdict.reinstated ? 'SIM' : 'NÃO'}
                      </strong>
                    </span>
                  </div>
                </div>
              )}
            </LawsuitCard>
          ))}
        </div>
      )}
    </LegalContainer>
  );
};
