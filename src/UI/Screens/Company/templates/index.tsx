import React from 'react';
import {
  ScreenContainer,
  MainContent,
  NotificationPanel,
  NotificationItem,
  DayControlBar,
} from './style';
import { useCompanyScreen } from '../hooks/useCompanyScreen';
import { TopNavigation } from '@/UI/Components/organisms/TopNavigation';
import { OfficeSimulationView } from '@/UI/Components/organisms/OfficeSimulationView';
import { FinancialLedger } from '@/UI/Components/organisms/FinancialLedger';
import { StaffManagement } from '@/UI/Components/organisms/StaffManagement';
import { ProductCatalog } from '@/UI/Components/organisms/ProductCatalog';
import { LegalDepartment } from '@/UI/Components/organisms/LegalDepartment';
import { WorkshiftConfig } from '@/UI/Components/molecules/WorkshiftConfig';
import { UrgentAlertModal } from '@/UI/Components/organisms/UrgentAlertModal';
import { DialogueModal } from '@/UI/Components/organisms/DialogueModal';
import { DayRecapModal } from '@/UI/Components/organisms/DayRecapModal';
import { OfficeRenovationModal } from '@/UI/Components/organisms/OfficeRenovationModal';
import { EmployeeInteractionModal } from '@/UI/Components/organisms/EmployeeInteractionModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { PixelBadge } from '@/UI/Components/atom/PixelBadge';
import {
  Bell,
  AlertCircle,
  Info,
  CheckCircle2,
  Play,
  Square,
  Home,
  SunMedium,
  Clock,
} from 'lucide-react';

export const CompanyScreenTemplate: React.FC = () => {
  const {
    game,
    company,
    finance,
    employee,
    isRenovationModalOpen,
    handleOpenRenovations,
    handleCloseRenovations,
    handlePerformRenovation,
    handleBuyComfortUpgrade,
    handleRelocateOffice,
    isEmployeeModalOpen,
    selectedEmployeeForModal,
    handleOpenEmployeeModal,
    handleCloseEmployeeModal,
    handleSetEmployeeDailyTask,
    handleTransferDepartment,
    handleGiveFeedback,
    handleSetSpeed,
    handleSelectTab,
    handleUpdateWorkshift,
    handleBuyDesk,
    handleRepairDesk,
    handleHire,
    handleFire,
    handlePromote,
    handleProduceBatch,
    handlePayOffLoanChunk,
    handleAssignLawyer,
    handleSimulateHearing,
    handleSelectDialogueChoice,
    handleResolveUrgentAlert,
    handleAssignLeader,
    handleToggleDirective,
    handleStartDay,
    handleEndDay,
    handleAdvanceToNextDay,
    handleReturnToMenu,
    hasCltCleaner,
    handleSetCleaningService,
  } = useCompanyScreen();

  const isWorking = game.dayPhase === 'working';
  const isPlanning = game.dayPhase === 'planning';

  return (
    <ScreenContainer>
      <TopNavigation
        companyName={company.name}
        president={company.president}
        companyLevel={company.level}
        cash={finance.cash}
        totalDebt={finance.bankLoan.totalDebtRemaining}
        time={game.time}
        speed={game.speed}
        activeTab={game.activeTab}
        onSetSpeed={handleSetSpeed}
        onSelectTab={handleSelectTab}
      />

      {/* Barra de Controle de Ciclo de Expediente Diário */}
      <DayControlBar>
        <div className="flex items-center gap-3">
          {isPlanning ? (
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-amber-500/20 border border-amber-500/40 text-amber-400">
                <SunMedium size={18} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-pixel text-[11px] text-white">PLANEJAMENTO MATINAL</span>
                  <PixelBadge bg="#d97706">DIA {game.time.day}</PixelBadge>
                </div>
                <p className="font-screen text-[11px] text-slate-400">
                  Defina metas, contratações e mobília. Clique em &ldquo;Iniciar Expediente&rdquo; para abrir a empresa.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 animate-pulse">
                <Clock size={18} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-pixel text-[11px] text-emerald-300">EXPEDIENTE EM OPERAÇÃO</span>
                  <PixelBadge bg="#16a34a">{game.time.hour}:00 às {game.workshift.endHour}:00</PixelBadge>
                </div>
                <p className="font-screen text-[11px] text-slate-400">
                  Colaboradores trabalhando e vendas ativas. O expediente encerra às {game.workshift.endHour}:00.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isPlanning && (
            <PixelButton variant="success" size="md" onClick={handleStartDay}>
              <Play size={14} className="inline mr-1" /> ▶ INICIAR EXPEDIENTE
            </PixelButton>
          )}

          {isWorking && (
            <PixelButton variant="danger" size="sm" onClick={handleEndDay}>
              <Square size={12} className="inline mr-1" /> ⏹ Encerrar Expediente
            </PixelButton>
          )}

          <PixelButton variant="secondary" size="sm" onClick={handleReturnToMenu} title="Salvar e Voltar ao Menu">
            <Home size={12} className="inline mr-1" /> Menu
          </PixelButton>
        </div>
      </DayControlBar>

      <MainContent>
        {/* Barra de Ajuste de Expediente Corporativo */}
        <WorkshiftConfig
          workshift={game.workshift}
          onUpdateWorkshift={handleUpdateWorkshift}
        />

        {/* Painel de Avisos e Notificações Rápidas */}
        {game.notifications.length > 0 && (
          <NotificationPanel>
            <div className="flex items-center gap-2 text-[10px] font-pixel text-slate-400 border-b border-slate-800 pb-1">
              <Bell size={12} className="text-amber-400" />
              Diário de Ocorrências da Presidência
            </div>
            {game.notifications.slice(0, 3).map((notif) => (
              <NotificationItem key={notif.id} $type={notif.type}>
                {notif.type === 'danger' && <AlertCircle size={14} className="shrink-0" />}
                {notif.type === 'warning' && <AlertCircle size={14} className="shrink-0" />}
                {notif.type === 'success' && <CheckCircle2 size={14} className="shrink-0" />}
                {notif.type === 'info' && <Info size={14} className="shrink-0" />}
                <span>
                  <strong>[Dia {notif.time.day} - {notif.time.hour}:00]</strong> {notif.title}: {notif.message}
                </span>
              </NotificationItem>
            ))}
          </NotificationPanel>
        )}

        {/* Telas / Abas Ativas */}
        {game.activeTab === 'office' && (
          <OfficeSimulationView
            company={company}
            employees={employee.employees}
            onSelectEmployee={handleOpenEmployeeModal}
            onBuyWorkstation={handleBuyDesk}
            onRepairWorkstation={handleRepairDesk}
            onOpenRenovations={handleOpenRenovations}
          />
        )}

        {game.activeTab === 'finance' && (
          <FinancialLedger
            cash={finance.cash}
            bankLoan={finance.bankLoan}
            monthlyRent={finance.monthlyRent}
            history={finance.history}
            monthRevenue={finance.monthRevenue}
            monthExpenses={finance.monthExpenses}
            onPayOffLoanChunk={handlePayOffLoanChunk}
          />
        )}

        {game.activeTab === 'employees' && (
          <StaffManagement
            employees={employee.employees}
            candidates={employee.candidates}
            workstations={company.workstations}
            cash={finance.cash}
            hasHRDepartment={company.departments.RH}
            delegations={company.delegations}
            onHire={handleHire}
            onFire={handleFire}
            onPromote={handlePromote}
            onAssignLeader={handleAssignLeader}
            onToggleDirective={handleToggleDirective}
            onInteract={handleOpenEmployeeModal}
          />
        )}

        {game.activeTab === 'products' && (
          <ProductCatalog
            products={company.products}
            cash={finance.cash}
            onProduceBatch={handleProduceBatch}
          />
        )}

        {game.activeTab === 'legal' && (
          <LegalDepartment
            lawsuits={employee.lawsuits}
            employees={employee.employees}
            cash={finance.cash}
            onAssignLawyer={handleAssignLawyer}
            onSimulateHearing={handleSimulateHearing}
          />
        )}
      </MainContent>

      {/* Modais Globais de Emergência, Diálogo, Fechamento Diário e Reformas Prediais */}
      <UrgentAlertModal
        alert={game.activeUrgentAlert}
        onResolveAlert={handleResolveUrgentAlert}
      />

      <DialogueModal
        dialogue={game.activeDialogue}
        onSelectChoice={handleSelectDialogueChoice}
      />

      <DayRecapModal
        isOpen={game.dayPhase === 'recap'}
        recapData={game.recapData}
        onAdvanceDay={handleAdvanceToNextDay}
      />

      <OfficeRenovationModal
        isOpen={isRenovationModalOpen}
        onClose={handleCloseRenovations}
        company={company}
        finance={finance}
        hasCltCleaner={hasCltCleaner}
        onPerformRenovation={handlePerformRenovation}
        onSetCleaningService={handleSetCleaningService}
        onBuyComfortUpgrade={handleBuyComfortUpgrade}
        onRelocateOffice={handleRelocateOffice}
      />

      <EmployeeInteractionModal
        isOpen={isEmployeeModalOpen}
        onClose={handleCloseEmployeeModal}
        employee={selectedEmployeeForModal}
        onSetDailyTask={handleSetEmployeeDailyTask}
        onTransferDepartment={handleTransferDepartment}
        onGiveFeedback={handleGiveFeedback}
        onPromote={handlePromote}
        onFire={handleFire}
      />
    </ScreenContainer>
  );
};
