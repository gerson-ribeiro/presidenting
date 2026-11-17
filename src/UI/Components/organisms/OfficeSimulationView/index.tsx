import React from 'react';
import {
  FloorplanContainer,
  OfficeHeaderBar,
  RoomsGrid,
  RoomCard,
  RoomHeader,
  DeskGrid,
  DeskCard,
  EmoteBubble,
  SmokeEffect,
  TypingIndicator,
} from './style';
import { PixelAvatar } from '@/UI/Components/atom/PixelAvatar';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import type { Employee, Workstation } from '@/Shared/Types';
import type { CompanyState } from '@/Core/Redux/slices/companySlice';
import { formatCurrency, getRoleTitle } from '@/Shared/Utils/formatters';
import {
  Building,
  Monitor,
  MonitorOff,
  Coffee,
  PlusCircle,
  Wrench,
  UserCheck,
  Briefcase,
  Layers,
  Stethoscope,
  Clock,
} from 'lucide-react';

import { COMFORT_UPGRADES } from '@/Shared/Constants/officeCatalog';

export interface OfficeSimulationViewProps {
  company: CompanyState;
  employees: Employee[];
  currentHour?: number;
  onSelectEmployee: (employee: Employee) => void;
  onBuyWorkstation?: () => void;
  onRepairWorkstation?: (workstationId: string) => void;
  onOpenRenovations?: () => void;
}

export const OfficeSimulationView: React.FC<OfficeSimulationViewProps> = ({
  company,
  employees,
  currentHour,
  onSelectEmployee,
  onBuyWorkstation,
  onRepairWorkstation,
  onOpenRenovations,
}) => {
  const building = company.officeBuilding;
  const currentMax = company.currentOfficeMaxDesks || building?.baseDesks || 6;
  const ceilingMax = building?.maxDesks || 6;
  const currentDesksCount = company.workstations.length;
  const canAddDesk = currentDesksCount < currentMax;

  // Find employees in break areas
  const coffeeEmployees = employees.filter(
    (e) => e.status === 'coffee' || e.status === 'slacking'
  );
  const toiletEmployees = employees.filter((e) => e.status === 'toilet');

  const getEmote = (emp: Employee) => {
    switch (emp.status) {
      case 'working':
        return '💡';
      case 'coffee':
        return '☕';
      case 'toilet':
        return '🚽';
      case 'gossiping':
        return '💬';
      case 'slacking':
        return '😴';
      case 'in_meeting':
        return '📊';
      case 'requesting_leave':
        return '🏖️';
      case 'requesting_raise':
        return '💰';
      case 'incident':
        return '⚠️';
      default:
        return '💼';
    }
  };

  const getAvatarMood = (emp: Employee): 'normal' | 'happy' | 'stressed' | 'tired' => {
    if (emp.status === 'incident' || emp.morale < 30) return 'stressed';
    if (emp.energy < 30) return 'tired';
    if (emp.morale > 75) return 'happy';
    return 'normal';
  };

  return (
    <FloorplanContainer>
      {/* Top Header Bar */}
      <OfficeHeaderBar>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-800 border border-slate-600 text-sky-400">
            <Building size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-pixel text-xs text-white">
                {building?.name || 'Sede da Empresa'}
              </h3>
              <PixelBadge bg="#0284c7">
                {company.salesChannel === 'loja_fisica' ? '🏬 Loja Física' : '🌐 E-Commerce'}
              </PixelBadge>
              {company.condoFee > 0 && (
                <PixelBadge bg="#334155">
                  Condomínio: {formatCurrency(company.condoFee)}/mês
                </PixelBadge>
              )}
            </div>
            <div className="flex items-center gap-3 mt-0.5">
              <p className="font-screen text-[10px] text-slate-400">
                Capacidade: {currentDesksCount}/{currentMax} Liberadas (Teto: {ceilingMax} Mesas)
              </p>
              {company.condoFee > 0 && (
                <div className="flex items-center gap-1.5 font-screen text-[10px]">
                  <span className="text-slate-400">🧹 Higiene:</span>
                  <div className="w-14 bg-slate-950 h-2 border border-slate-700 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        company.cleanlinessLevel < 20
                          ? 'bg-rose-500'
                          : company.cleanlinessLevel < 40
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${company.cleanlinessLevel}%` }}
                    />
                  </div>
                  <span
                    className={`font-pixel text-[8px] ${
                      company.cleanlinessLevel < 40 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
                    }`}
                  >
                    {company.cleanlinessLevel}%
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {company.comfortUpgrades && company.comfortUpgrades.length > 0 && (
            <div className="hidden sm:flex items-center gap-1">
              {company.comfortUpgrades.map((uId) => {
                const u = COMFORT_UPGRADES.find((item) => item.id === uId);
                return u ? (
                  <span key={uId} title={u.perkSummary}>
                    <PixelBadge bg="#065f46">
                      {u.icon} {u.name}
                    </PixelBadge>
                  </span>
                ) : null;
              })}
            </div>
          )}

          {onOpenRenovations && (
            <PixelButton
              variant="gold"
              size="sm"
              onClick={onOpenRenovations}
              title="Obras estruturais, conforto e mudança de sede"
            >
              🏗️ Reformas & Sede
            </PixelButton>
          )}

          {canAddDesk && onBuyWorkstation && (
            <PixelButton
              variant="primary"
              size="sm"
              onClick={onBuyWorkstation}
              title="Adiciona nova mesa com PC (R$ 800)"
            >
              <PlusCircle size={12} className="inline mr-1" />
              Comprar Mesa (R$ 800)
            </PixelButton>
          )}
        </div>
      </OfficeHeaderBar>

      {/* Main Floorplan Layout */}
      <RoomsGrid>
        {/* Room 1: Sala da Diretoria Executiva */}
        <RoomCard $borderColor="#eab308" $cols={1}>
          <RoomHeader $bgColor="#422006">
            <span className="font-pixel text-[10px] text-amber-300 flex items-center gap-1.5">
              <Briefcase size={12} /> DIRETORIA EXECUTIVA
            </span>
            <span className="font-screen text-[9px] text-amber-400">Privativo</span>
          </RoomHeader>

          <div className="p-4 flex flex-col items-center justify-center flex-1 bg-gradient-to-b from-amber-950/20 to-slate-950/60 border-t border-amber-900/40">
            {/* President Desk Visual */}
            <div className="w-full max-w-[240px] bg-amber-950 border-2 border-amber-600 p-3 flex flex-col items-center relative shadow-lg">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-yellow-500 text-black font-pixel text-[8px] px-2 py-0.5 border border-black uppercase font-bold">
                PRESIDENTE
              </div>

              <div className="my-2 flex items-center justify-center">
                <PixelAvatar
                  customization={company.president}
                  seed={company.president ? undefined : 777}
                  size={54}
                  mood={company.president?.mood || 'normal'}
                />
              </div>

              <div className="w-full bg-slate-900 border border-amber-700/60 p-1.5 text-center mt-1">
                <span className="font-screen font-bold text-xs text-amber-300 block truncate" title={company.president?.name}>
                  {company.president?.name || 'Presidente Executivo'}
                </span>
                <span className="font-screen text-[8px] text-slate-400">
                  {company.name} • Nível {company.level}
                </span>
              </div>
            </div>

            <div className="mt-3 text-center">
              <span className="font-screen text-[10px] text-slate-400 italic">
                &ldquo;Aqui são tomadas as decisões que evitam a falência.&rdquo;
              </span>
            </div>
          </div>
        </RoomCard>

        {/* Room 2: Salão Operacional (Workstations Grid) */}
        <RoomCard $borderColor="#0284c7" $cols={2}>
          <RoomHeader $bgColor="#082f49">
            <span className="font-pixel text-[10px] text-sky-300 flex items-center gap-1.5">
              <Monitor size={12} /> SALÃO OPERACIONAL DE MESAS
            </span>
            <span className="font-screen text-[9px] text-sky-400">
              {employees.filter((e) => e.workstationId).length}/{company.workstations.length} Ocupadas
            </span>
          </RoomHeader>

          <DeskGrid>
            {company.workstations.map((desk: Workstation) => {
              const assignedEmp = employees.find((e) => e.workstationId === desk.id);

              if (desk.isBroken) {
                return (
                  <DeskCard
                    key={desk.id}
                    $isOccupied={false}
                    $isBroken={true}
                    onClick={() => onRepairWorkstation && onRepairWorkstation(desk.id)}
                  >
                    <SmokeEffect>💨</SmokeEffect>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-pixel text-[9px] text-rose-400">{desk.name}</span>
                      <PixelBadge bg="#dc2626">DANIFICADO</PixelBadge>
                    </div>
                    <div className="py-3 flex flex-col items-center justify-center text-center">
                      <Wrench size={24} className="text-rose-500 mb-1 animate-bounce" />
                      <span className="font-pixel text-[9px] text-rose-300">COMPUTADOR QUEBRADO</span>
                      <span className="font-screen text-[8px] text-slate-400 mt-1">
                        Clique para consertar (R$ 150)
                      </span>
                    </div>
                  </DeskCard>
                );
              }

              if (assignedEmp) {
                if (assignedEmp.status === 'not_arrived') {
                  const isPastEndHour = (currentHour ?? 0) >= 18;
                  return (
                    <DeskCard
                      key={desk.id}
                      $isOccupied={false}
                      $isBroken={false}
                      onClick={() => onSelectEmployee(assignedEmp)}
                      className="border-slate-700 bg-slate-900/60 hover:border-slate-500"
                    >
                      <div className="flex items-center justify-between gap-1.5 mb-2">
                        <span className="font-pixel text-[9px] text-slate-400 shrink-0">
                          {desk.name}
                        </span>
                        <PixelBadge bg={isPastEndHour ? '#334155' : '#475569'}>
                          {isPastEndHour ? 'JÁ SAIU 🏠' : 'NÃO CHEGOU'}
                        </PixelBadge>
                      </div>

                      <div className="flex items-center gap-2.5 my-1 opacity-70">
                        <div className="w-10 h-10 bg-slate-950 border border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-500 shrink-0">
                          <MonitorOff size={18} className="text-slate-600" />
                          <span className="font-screen text-[7px] text-slate-500">Standby</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-screen font-bold text-xs text-slate-300 block truncate" title={assignedEmp.name}>
                            {assignedEmp.name}
                          </span>
                          <span className="font-screen text-[9px] text-slate-400 block mt-0.5">
                            {isPastEndHour ? 'Expediente encerrado (Foi para casa)' : 'Fora do expediente (PC Desligado)'}
                          </span>
                          <span className="font-screen text-[8px] text-slate-500 block mt-0.5 uppercase">
                            {getRoleTitle(assignedEmp.role)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 pt-1 border-t border-slate-800 flex items-center justify-between font-screen text-[9px] text-slate-400">
                        <span className="italic truncate flex-1 pr-1 text-slate-400" title={assignedEmp.currentThought}>
                          &ldquo;{assignedEmp.currentThought}&rdquo;
                        </span>
                        <span className="text-[10px] shrink-0">{isPastEndHour ? '🏠' : '💤'}</span>
                      </div>
                    </DeskCard>
                  );
                }

                if (assignedEmp.status === 'absent') {
                  return (
                    <DeskCard
                      key={desk.id}
                      $isOccupied={false}
                      $isBroken={false}
                      onClick={() => onSelectEmployee(assignedEmp)}
                      className="border-rose-800/80 bg-rose-950/30 hover:border-rose-600"
                    >
                      <EmoteBubble title="Atestado Médico">🤒</EmoteBubble>
                      <div className="flex items-center justify-between gap-1.5 mb-2">
                        <span className="font-pixel text-[9px] text-rose-300 shrink-0">
                          {desk.name}
                        </span>
                        <PixelBadge bg="#be123c">ATESTADO 🩺</PixelBadge>
                      </div>

                      <div className="flex items-center gap-2.5 my-1">
                        <div className="w-10 h-10 bg-slate-950 border border-rose-800/80 flex items-center justify-center text-rose-400 shrink-0">
                          <Stethoscope size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-screen font-bold text-xs text-rose-200 block truncate" title={assignedEmp.name}>
                            {assignedEmp.name}
                          </span>
                          <span className="font-screen text-[9px] text-rose-400 block">
                            🩺 Faltou (Atestado Médico)
                          </span>
                          <span className="font-screen text-[8px] text-slate-400 block mt-0.5 uppercase">
                            {getRoleTitle(assignedEmp.role)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 pt-1 border-t border-rose-900/60 flex items-center justify-between font-screen text-[9px] text-rose-300">
                        <span className="italic truncate flex-1 pr-1 text-rose-300" title={assignedEmp.currentThought}>
                          &ldquo;{assignedEmp.currentThought}&rdquo;
                        </span>
                        <span className="text-[10px] shrink-0">🩺</span>
                      </div>
                    </DeskCard>
                  );
                }

                if (assignedEmp.status === 'late') {
                  return (
                    <DeskCard
                      key={desk.id}
                      $isOccupied={false}
                      $isBroken={false}
                      onClick={() => onSelectEmployee(assignedEmp)}
                      className="border-amber-700/80 bg-amber-950/30 hover:border-amber-500"
                    >
                      <EmoteBubble title="Atrasado(a)">⏰</EmoteBubble>
                      <div className="flex items-center justify-between gap-1.5 mb-2">
                        <span className="font-pixel text-[9px] text-amber-300 shrink-0">
                          {desk.name}
                        </span>
                        <PixelBadge bg="#b45309">ATRASADO ⏰</PixelBadge>
                      </div>

                      <div className="flex items-center gap-2.5 my-1">
                        <div className="w-10 h-10 bg-slate-950 border border-amber-800/80 flex items-center justify-center text-amber-400 shrink-0">
                          <Clock size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-screen font-bold text-xs text-amber-200 block truncate" title={assignedEmp.name}>
                            {assignedEmp.name}
                          </span>
                          <span className="font-screen text-[9px] text-amber-400 block">
                            ⏰ Atrasado no Trânsito / Chegada Tardia
                          </span>
                          <span className="font-screen text-[8px] text-slate-400 block mt-0.5 uppercase">
                            {getRoleTitle(assignedEmp.role)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 pt-1 border-t border-amber-900/60 flex items-center justify-between font-screen text-[9px] text-amber-300">
                        <span className="italic truncate flex-1 pr-1 text-amber-300" title={assignedEmp.currentThought}>
                          &ldquo;{assignedEmp.currentThought}&rdquo;
                        </span>
                        <span className="text-[10px] shrink-0">⏳</span>
                      </div>
                    </DeskCard>
                  );
                }

                if (assignedEmp.status === 'coffee') {
                  return (
                    <DeskCard
                      key={desk.id}
                      $isOccupied={true}
                      $isBroken={false}
                      onClick={() => onSelectEmployee(assignedEmp)}
                      className="border-amber-700/60 bg-amber-950/20"
                    >
                      <EmoteBubble title="Na Copa">☕</EmoteBubble>
                      <div className="flex items-center justify-between gap-1.5 mb-2">
                        <span className="font-pixel text-[9px] text-amber-300 shrink-0">
                          {desk.name}
                        </span>
                        <PixelBadge bg="#d97706">NA COPA</PixelBadge>
                      </div>

                      <div className="flex items-center gap-2.5 my-1">
                        <div className="w-10 h-10 bg-slate-950 border border-amber-800/60 flex items-center justify-center text-amber-400 shrink-0">
                          <Coffee size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-screen font-bold text-xs text-white block truncate" title={assignedEmp.name}>
                            {assignedEmp.name}
                          </span>
                          <span className="font-screen text-[9px] text-amber-400 block">
                            ☕ Na Copa (Pausa café)
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 pt-1 border-t border-slate-700/60 flex items-center justify-between font-screen text-[9px] text-slate-300">
                        <span className="italic truncate flex-1 pr-1 text-slate-300" title={assignedEmp.currentThought}>
                          &ldquo;{assignedEmp.currentThought}&rdquo;
                        </span>
                        <UserCheck size={10} className="text-amber-400 shrink-0" />
                      </div>
                    </DeskCard>
                  );
                }

                if (assignedEmp.status === 'toilet') {
                  return (
                    <DeskCard
                      key={desk.id}
                      $isOccupied={true}
                      $isBroken={false}
                      onClick={() => onSelectEmployee(assignedEmp)}
                      className="border-teal-700/60 bg-teal-950/20"
                    >
                      <EmoteBubble title="No Banheiro">🚽</EmoteBubble>
                      <div className="flex items-center justify-between gap-1.5 mb-2">
                        <span className="font-pixel text-[9px] text-teal-300 shrink-0">
                          {desk.name}
                        </span>
                        <PixelBadge bg="#0d9488">NO BANHEIRO</PixelBadge>
                      </div>

                      <div className="flex items-center gap-2.5 my-1">
                        <div className="w-10 h-10 bg-slate-950 border border-teal-800/60 flex items-center justify-center text-teal-400 shrink-0">
                          <Layers size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-screen font-bold text-xs text-white block truncate" title={assignedEmp.name}>
                            {assignedEmp.name}
                          </span>
                          <span className="font-screen text-[9px] text-teal-400 block">
                            🚻 No Sanitário
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 pt-1 border-t border-slate-700/60 flex items-center justify-between font-screen text-[9px] text-slate-300">
                        <span className="italic truncate flex-1 pr-1 text-slate-300" title={assignedEmp.currentThought}>
                          &ldquo;{assignedEmp.currentThought}&rdquo;
                        </span>
                        <UserCheck size={10} className="text-teal-400 shrink-0" />
                      </div>
                    </DeskCard>
                  );
                }

                const isWorking = assignedEmp.status === 'working';
                const isArriving = assignedEmp.status === 'arriving';

                return (
                  <DeskCard
                    key={desk.id}
                    $isOccupied={true}
                    $isBroken={false}
                    onClick={() => onSelectEmployee(assignedEmp)}
                  >
                    <EmoteBubble title={`Status: ${assignedEmp.status}`}>
                      {getEmote(assignedEmp)}
                    </EmoteBubble>

                    <div className="flex items-center justify-between gap-1.5 mb-2">
                      <span className="font-pixel text-[9px] text-sky-400 shrink-0">
                        {desk.name}
                      </span>
                      <PixelBadge bg={isArriving ? '#0284c7' : '#1e3a8a'} className="text-[8px] truncate">
                        {isArriving ? 'CHEGANDO' : getRoleTitle(assignedEmp.role)}
                      </PixelBadge>
                    </div>

                    <div className="flex items-center gap-2.5 my-1">
                      <PixelAvatar
                        seed={assignedEmp.avatarSeed}
                        size={40}
                        mood={getAvatarMood(assignedEmp)}
                      />
                      <div className="flex-1 min-w-0">
                        <span className="font-screen font-bold text-xs text-white block truncate" title={assignedEmp.name}>
                          {assignedEmp.name}
                        </span>
                        <div className="flex items-center gap-1 font-screen text-[9px] text-emerald-400 mt-0.5">
                          {isWorking ? (
                            <>
                              <span>Digitando</span>
                              <TypingIndicator>...</TypingIndicator>
                            </>
                          ) : isArriving ? (
                            <span className="text-sky-400 animate-pulse">🚶‍♂️ Bateu ponto / Sentando...</span>
                          ) : assignedEmp.status === 'gossiping' ? (
                            <span className="text-purple-400">💬 Fofocando</span>
                          ) : (
                            <span className="text-slate-400">😴 Enrolando</span>
                          )}
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 mt-1 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full transition-all"
                            style={{ width: `${assignedEmp.morale}%` }}
                            title={`Moral: ${assignedEmp.morale}%`}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 pt-1 border-t border-slate-700/60 flex items-center justify-between font-screen text-[9px] text-slate-300">
                      <span className="italic truncate flex-1 pr-1 text-slate-300" title={assignedEmp.currentThought}>
                        &ldquo;{assignedEmp.currentThought}&rdquo;
                      </span>
                      <UserCheck size={10} className="text-emerald-400 shrink-0" />
                    </div>
                  </DeskCard>
                );
              }

              return (
                <DeskCard
                  key={desk.id}
                  $isOccupied={false}
                  $isBroken={false}
                  className="opacity-75 hover:opacity-100"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-pixel text-[9px] text-slate-400">{desk.name}</span>
                    <PixelBadge bg="#334155">VAGA</PixelBadge>
                  </div>
                  <div className="py-4 flex flex-col items-center justify-center text-center">
                    <Monitor size={22} className="text-slate-600 mb-1" />
                    <span className="font-pixel text-[8px] text-slate-400">ESTAÇÃO LIVRE</span>
                    <span className="font-screen text-[8px] text-slate-500 mt-1">
                      Pronta para contratação CLT
                    </span>
                  </div>
                </DeskCard>
              );
            })}

            {canAddDesk && onBuyWorkstation && (
              <div
                onClick={onBuyWorkstation}
                className="border-2 border-dashed border-sky-500/70 bg-sky-950/40 hover:bg-sky-900/60 hover:border-sky-400 p-4 rounded flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[140px]"
                title="Alugar nova estação de trabalho (R$ 800)"
              >
                <PlusCircle size={26} className="text-sky-400 mb-1.5" />
                <span className="font-pixel text-[9px] text-sky-200">[➕ Alugar Estação]</span>
                <span className="font-screen text-[8px] text-slate-300 mt-1">R$ 800 (mesa + PC)</span>
              </div>
            )}
          </DeskGrid>
        </RoomCard>

        {/* Room 3: Copa & Sanitários (Áreas de Descompressão) */}
        <div className="flex flex-col gap-4">
          {/* Copa & Café */}
          <RoomCard $borderColor="#d97706" $cols={1}>
            <RoomHeader $bgColor="#451a03">
              <span className="font-pixel text-[10px] text-amber-300 flex items-center gap-1.5">
                <Coffee size={12} /> COPA & DESCOMPRESSÃO
              </span>
              <span className="font-screen text-[9px] text-amber-400">
                {coffeeEmployees.length} pessoas
              </span>
            </RoomHeader>

            <div className="p-3 flex flex-col gap-2 min-h-[120px]">
              <div className="flex items-center gap-2 p-2 bg-amber-950/40 border border-amber-800/40">
                <span className="text-xl">☕</span>
                <div>
                  <span className="font-pixel text-[9px] text-amber-300 block">Cafeteira Expressa</span>
                  <span className="font-screen text-[8px] text-slate-400">
                    Recupera energia e reduz drama
                  </span>
                </div>
              </div>

              {onOpenRenovations && (
                <div
                  onClick={onOpenRenovations}
                  className="p-2 border border-dashed border-amber-600/70 bg-amber-950/30 hover:bg-amber-900/50 hover:border-amber-400 flex items-center justify-center gap-2 cursor-pointer transition-all rounded"
                  title="Instalar benfeitorias de conforto e melhorias no escritório"
                >
                  <span className="text-sm">✨</span>
                  <span className="font-pixel text-[9px] text-amber-300">[➕ Instalar Melhoria]</span>
                </div>
              )}

              {coffeeEmployees.length === 0 ? (
                <div className="py-2 text-center font-screen text-[9px] text-slate-500 italic">
                  Ninguém no café no momento.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 pt-1">
                  {coffeeEmployees.map((emp) => (
                    <div
                      key={emp.id}
                      onClick={() => onSelectEmployee(emp)}
                      className="flex items-center gap-1.5 p-1 bg-slate-900 border border-amber-600/50 cursor-pointer hover:border-amber-400"
                      title={`${emp.name} está tomando café`}
                    >
                      <PixelAvatar seed={emp.avatarSeed} size={24} mood="happy" />
                      <span className="font-pixel text-[8px] text-amber-200 truncate max-w-[70px]">
                        {emp.name.split(' ')[0]}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </RoomCard>

          {/* Sanitários Corporativos */}
          <RoomCard $borderColor="#0d9488" $cols={1}>
            <RoomHeader $bgColor="#134e4a">
              <span className="font-pixel text-[10px] text-teal-300 flex items-center gap-1.5">
                <Layers size={12} /> SANITÁRIOS
              </span>
              <span className="font-screen text-[9px] text-teal-400">
                {toiletEmployees.length} ocupado(s)
              </span>
            </RoomHeader>

            <div className="p-3 flex flex-col gap-2">
              <div className="flex items-center gap-2 p-1.5 bg-teal-950/40 border border-teal-800/40">
                <span className="text-base">🚻</span>
                <span className="font-screen text-[8px] text-teal-300">Banheiro dos Funcionários</span>
              </div>

              {toiletEmployees.length === 0 ? (
                <div className="py-1 text-center font-screen text-[9px] text-slate-500 italic">
                  Banheiros desocupados.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 pt-1">
                  {toiletEmployees.map((emp) => (
                    <div
                      key={emp.id}
                      onClick={() => onSelectEmployee(emp)}
                      className="flex items-center gap-1.5 p-1 bg-slate-900 border border-teal-600/50 cursor-pointer"
                      title={`${emp.name} está no banheiro`}
                    >
                      <PixelAvatar seed={emp.avatarSeed} size={24} mood="normal" />
                      <span className="font-pixel text-[8px] text-teal-200 truncate max-w-[70px]">
                        {emp.name.split(' ')[0]}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </RoomCard>
        </div>
      </RoomsGrid>

      {/* Opção In-Canvas de Expansão de Sala / Novo Anexo */}
      {onOpenRenovations && (
        <div
          onClick={onOpenRenovations}
          className="mt-4 p-3.5 border-2 border-dashed border-amber-600/70 bg-amber-950/20 hover:bg-amber-900/40 hover:border-amber-400 flex flex-col sm:flex-row items-center justify-between gap-3 cursor-pointer rounded transition-all shadow-md"
          title="Alugar nova sala, anexo corporativo ou mudar de sede"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-900/60 border border-amber-600 text-amber-300">
              <Building size={20} />
            </div>
            <div>
              <span className="font-pixel text-[10px] text-amber-200 block">
                [➕ Alugar Nova Sala / Anexo de Descontração]
              </span>
              <span className="font-screen text-xs text-slate-300">
                Adicione novas salas de reunião, espaço lounge, estúdios ou amplie a planta do imóvel.
              </span>
            </div>
          </div>
          <PixelButton
            variant="gold"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onOpenRenovations();
            }}
          >
            🏗️ Expandir Imóvel
          </PixelButton>
        </div>
      )}
    </FloorplanContainer>
  );
};
