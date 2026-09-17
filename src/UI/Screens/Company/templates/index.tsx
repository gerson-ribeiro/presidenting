import React from 'react';
import { ScreenContainer, MainContent, NotificationPanel, NotificationItem } from './style';
import { useCompanyScreen } from '../hooks/useCompanyScreen';
import { TopNavigation } from '@/UI/Components/organisms/TopNavigation';
import { OfficeView } from '@/UI/Components/organisms/OfficeView';
import { FinancialLedger } from '@/UI/Components/organisms/FinancialLedger';
import { StaffManagement } from '@/UI/Components/organisms/StaffManagement';
import { ProductCatalog } from '@/UI/Components/organisms/ProductCatalog';
import { LegalDepartment } from '@/UI/Components/organisms/LegalDepartment';
import { WorkshiftConfig } from '@/UI/Components/molecules/WorkshiftConfig';
import { UrgentAlertModal } from '@/UI/Components/organisms/UrgentAlertModal';
import { DialogueModal } from '@/UI/Components/organisms/DialogueModal';
import { Bell, AlertCircle, Info, CheckCircle2 } from 'lucide-react';

export const CompanyScreenTemplate: React.FC = () => {
  const {
    game,
    company,
    finance,
    employee,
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
    setSelectedEmployeeId,
  } = useCompanyScreen();

  return (
    <ScreenContainer>
      <TopNavigation
        companyName={company.name}
        companyLevel={company.level}
        cash={finance.cash}
        totalDebt={finance.bankLoan.totalDebtRemaining}
        time={game.time}
        speed={game.speed}
        activeTab={game.activeTab}
        onSetSpeed={handleSetSpeed}
        onSelectTab={handleSelectTab}
      />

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
          <OfficeView
            workstations={company.workstations}
            employees={employee.employees}
            onRepairDesk={handleRepairDesk}
            onBuyDesk={handleBuyDesk}
            onSelectEmployee={(id) => {
              setSelectedEmployeeId(id);
              handleSelectTab('employees');
            }}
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

      {/* Modais Globais de Emergência e Narrativa Procedural */}
      <UrgentAlertModal
        alert={game.activeUrgentAlert}
        onResolveAlert={handleResolveUrgentAlert}
      />

      <DialogueModal
        dialogue={game.activeDialogue}
        onSelectChoice={handleSelectDialogueChoice}
      />
    </ScreenContainer>
  );
};
