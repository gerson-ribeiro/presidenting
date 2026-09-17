import React from 'react';
import {
  OfficeContainer,
  FloorPlan,
  RoomDivider,
  RoomHeader,
  RoomTitle,
  DeskGrid,
  DeskCard,
  CommonAreasBar,
  CommonAreaCard,
} from './style';
import type { Workstation, Employee } from '@/Shared/Types';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { getRoleTitle, getStatusBadge } from '@/Shared/Utils/formatters';
import { Monitor, User, Wrench, Coffee, Bath, PlusCircle } from 'lucide-react';

export interface OfficeViewProps {
  workstations: Workstation[];
  employees: Employee[];
  onRepairDesk: (deskId: string) => void;
  onBuyDesk: () => void;
  onSelectEmployee: (empId: string) => void;
}

export const OfficeView: React.FC<OfficeViewProps> = ({
  workstations,
  employees,
  onRepairDesk,
  onBuyDesk,
  onSelectEmployee,
}) => {
  // Colaboradores que estão no café ou no banheiro
  const coffeeEmployees = employees.filter((e) => e.status === 'coffee');
  const toiletEmployees = employees.filter((e) => e.status === 'toilet');

  return (
    <OfficeContainer>
      <div className="flex justify-between items-center bg-slate-900 p-3 border border-slate-700">
        <div>
          <h2 className="font-pixel text-sm text-sky-400">Planta Baixa da Empresa</h2>
          <p className="font-screen text-xs text-slate-400">
            Capacidade: {employees.length}/{workstations.length} postos ocupados
          </p>
        </div>
        <PixelButton variant="success" onClick={onBuyDesk}>
          <PlusCircle size={14} />
          Comprar Estação (R$ 1.500)
        </PixelButton>
      </div>

      <FloorPlan>
        <RoomDivider>
          <RoomHeader>
            <RoomTitle>Salão Operacional & Administrativo</RoomTitle>
            <span className="font-mono text-xs text-slate-400">Ambiente de Produção e Vendas</span>
          </RoomHeader>

          <DeskGrid>
            {workstations.map((desk) => {
              const assignedEmp = employees.find((e) => e.workstationId === desk.id);
              const badge = assignedEmp ? getStatusBadge(assignedEmp.status) : null;

              return (
                <DeskCard
                  key={desk.id}
                  $isBroken={desk.isBroken}
                  $hasEmployee={!!assignedEmp}
                >
                  <div className="flex justify-between items-center text-xs font-pixel text-slate-300">
                    <span className="flex items-center gap-1">
                      <Monitor size={14} className={desk.isBroken ? 'text-red-400' : 'text-sky-400'} />
                      {desk.name}
                    </span>
                    {desk.isBroken && (
                      <PixelBadge bg="#b91c1c" color="#ffffff">
                        DANIFICADA
                      </PixelBadge>
                    )}
                  </div>

                  {assignedEmp ? (
                    <div
                      className="cursor-pointer bg-slate-900/80 p-2 border border-slate-700 hover:border-sky-400 transition"
                      onClick={() => onSelectEmployee(assignedEmp.id)}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-pixel text-xs text-white flex items-center gap-1">
                          <User size={12} className="text-emerald-400" />
                          {assignedEmp.name}
                        </span>
                        {badge && (
                          <span className={`text-[8px] font-pixel px-1 py-0.5 rounded ${badge.color}`}>
                            {badge.label}
                          </span>
                        )}
                      </div>
                      <p className="font-screen text-[10px] text-slate-400 mb-1">
                        {getRoleTitle(assignedEmp.role)}
                      </p>
                      <p className="font-retro text-xs text-slate-300 italic truncate">
                        "{assignedEmp.currentThought}"
                      </p>
                    </div>
                  ) : (
                    <div className="p-3 text-center border border-dashed border-slate-700 text-slate-500 font-screen text-xs">
                      Posto Vago (Aguardando Alocação)
                    </div>
                  )}

                  {desk.isBroken && (
                    <PixelButton
                      variant="warning"
                      onClick={() => onRepairDesk(desk.id)}
                    >
                      <Wrench size={12} />
                      Reparar (R$ 350)
                    </PixelButton>
                  )}
                </DeskCard>
              );
            })}
          </DeskGrid>
        </RoomDivider>

        {/* Áreas Comuns: Copa / Café e Banheiro */}
        <CommonAreasBar>
          <CommonAreaCard>
            <div className="flex items-center justify-between text-xs font-pixel text-amber-400 border-b border-slate-800 pb-1">
              <span className="flex items-center gap-2">
                <Coffee size={14} />
                Copa & Máquina de Café
              </span>
              <span className="text-[10px] text-slate-400 font-mono">{coffeeEmployees.length} presentes</span>
            </div>
            {coffeeEmployees.length > 0 ? (
              <div className="space-y-1">
                {coffeeEmployees.map((e) => (
                  <div key={e.id} className="text-xs font-retro text-amber-200">
                    ☕ <strong>{e.name}</strong>: "{e.currentThought}"
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs font-retro text-slate-600">Ninguém na copa no momento.</p>
            )}
          </CommonAreaCard>

          <CommonAreaCard>
            <div className="flex items-center justify-between text-xs font-pixel text-cyan-400 border-b border-slate-800 pb-1">
              <span className="flex items-center gap-2">
                <Bath size={14} />
                Banheiros da Empresa
              </span>
              <span className="text-[10px] text-slate-400 font-mono">{toiletEmployees.length} ocupando</span>
            </div>
            {toiletEmployees.length > 0 ? (
              <div className="space-y-1">
                {toiletEmployees.map((e) => (
                  <div key={e.id} className="text-xs font-retro text-cyan-200">
                    🚪 <strong>{e.name}</strong>: "{e.currentThought}"
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs font-retro text-slate-600">Banheiros livres.</p>
            )}
          </CommonAreaCard>
        </CommonAreasBar>
      </FloorPlan>
    </OfficeContainer>
  );
};
