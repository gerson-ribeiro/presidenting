import React from 'react';
import { WorkshiftContainer, SelectGroup, ShiftSelect } from './style';
import type { WorkshiftSettings } from '@/Shared/Types';
import { Clock } from 'lucide-react';

export interface WorkshiftConfigProps {
  workshift: WorkshiftSettings;
  onUpdateWorkshift: (workshift: WorkshiftSettings) => void;
}

export const WorkshiftConfig: React.FC<WorkshiftConfigProps> = ({
  workshift,
  onUpdateWorkshift,
}) => {
  const hoursOfOperation = workshift.endHour - workshift.startHour;

  return (
    <WorkshiftContainer>
      <div className="flex items-center gap-2 text-xs font-pixel text-sky-400">
        <Clock size={14} />
        Horário de Expediente Corporativo
      </div>

      <SelectGroup>
        <div className="flex items-center gap-2">
          <span className="font-screen text-xs text-slate-300">Início:</span>
          <ShiftSelect
            value={workshift.startHour}
            onChange={(e) =>
              onUpdateWorkshift({
                ...workshift,
                startHour: Number(e.target.value),
              })
            }
          >
            <option value={7}>07:00</option>
            <option value={8}>08:00</option>
            <option value={9}>09:00</option>
          </ShiftSelect>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-screen text-xs text-slate-300">Término:</span>
          <ShiftSelect
            value={workshift.endHour}
            onChange={(e) =>
              onUpdateWorkshift({
                ...workshift,
                endHour: Number(e.target.value),
              })
            }
          >
            <option value={17}>17:00</option>
            <option value={18}>18:00</option>
            <option value={19}>19:00</option>
            <option value={20}>20:00</option>
          </ShiftSelect>
        </div>

        <span className="font-mono text-xs text-emerald-400">
          ({hoursOfOperation}h diárias - Salto Noturno automático às {workshift.endHour}:00)
        </span>
      </SelectGroup>
    </WorkshiftContainer>
  );
};
