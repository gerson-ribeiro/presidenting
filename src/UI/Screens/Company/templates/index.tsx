import React from 'react';
import {
  ScreenContainer,
  MainContent,
} from './style';
import { useCompanyScreen } from '../hooks/useCompanyScreen';
import { useFullscreen } from '@/Core/Hooks/useFullscreen';
import { TopNavigation } from '@/UI/Components/organisms/TopNavigation';
import { OfficeSimulationView } from '@/UI/Components/organisms/OfficeSimulationView';
import { FinancialLedger } from '@/UI/Components/organisms/FinancialLedger';
import { StaffManagement } from '@/UI/Components/organisms/StaffManagement';
import { ProductCatalog } from '@/UI/Components/organisms/ProductCatalog';
import { LegalDepartment } from '@/UI/Components/organisms/LegalDepartment';
import { CompetitorMarket } from '@/UI/Components/organisms/CompetitorMarket';
import { MarketNewspaperModal } from '@/UI/Components/organisms/MarketNewspaperModal';
import { UrgentAlertModal } from '@/UI/Components/organisms/UrgentAlertModal';
import { DialogueModal } from '@/UI/Components/organisms/DialogueModal';
import { OfficeEventModal } from '@/UI/Components/organisms/OfficeEventModal';
import { DayRecapModal } from '@/UI/Components/organisms/DayRecapModal';
import { OfficeRenovationModal } from '@/UI/Components/organisms/OfficeRenovationModal';
import { EmployeeInteractionModal } from '@/UI/Components/organisms/EmployeeInteractionModal';
import { BuyWorkstationModal } from '@/UI/Components/organisms/BuyWorkstationModal';
import { CourtHearingModal } from '@/UI/Components/organisms/CourtHearingModal';
import { SatisfactionSurveyModal } from '@/UI/Components/organisms/SatisfactionSurveyModal';
import { QuestLog } from '@/UI/Components/organisms/QuestLog';
import { PresidentCabinet } from '@/UI/Components/organisms/PresidentCabinet';
import { MarketingHub } from '@/UI/Components/organisms/MarketingHub';
import { OfficeUnitSwitcher } from '@/UI/Components/molecules/OfficeUnitSwitcher';
import { BranchManagementHub } from '@/UI/Components/organisms/BranchManagementHub';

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
    isBuyWorkstationModalOpen,
    handleCloseBuyDesk,
    handleConfirmBuyWorkstation,
    handleReplenishCandidates,
    handleRepairDesk,
    handleHire,
    handleFire,
    handlePromote,
    handleProduceBatch,
    handleBuyRawMaterials,
    handleSetSelectedSupplier,
    handleSetITSupportService,
    handleSetITSupportOption,
    handleUpdateProductPrice,
    handleAddNewProduct,
    handleSetEmployeeDelegatedRole,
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
    hasCltCleaner,
    handleSetCleaningService,
    market,
    handleBuyStock,
    handleSellStock,
    handleSignConsultingContract,
    handleCancelConsultingContract,
    handleBidPublicTender,
    handleCancelPublicTender,
    handleAcceptInquiry,
    handleRejectInquiry,
    handleOpenNewspaper,
    handleCloseNewspaper,
    todayRealDate,
    handleClaimQuestReward,
    handleUnlockPresidentSkill,
    handleSetPresidentProLabore,
    handleBuyPersonalAsset,
    handleLaunchMarketingCampaign,
    handleDelegateMarketing,
    handleResolveOfficeEvent,
    handleOpenCourtHearing,
    handleCloseCourtHearing,
    handleProposeSettlement,
    handleRejectSettlementAndGoToDefense,
    handleSelectDefenseArgument,
    handleExecuteCourtVerdict,
    isSatisfactionSurveyModalOpen,
    handleOpenSatisfactionSurvey,
    handleCloseSatisfactionSurvey,
    handleRunNewSatisfactionSurvey,
    handleRetaliateFireEmployee,
    handleCynicalTransfer,
    handleStartPatentResearch,
    handleRegisterPatentINPI,
    handleTakeoverAsSubsidiary,
    handleMergeCompetitor,
    handleLiquidateCompetitor,
    handleBuyEspionageReport,
    officeUnitView,
    setOfficeUnitView,
    branches,
    maxBranchesAllowed,
    branchesDailyFixedCost,
    salesDemandBonusPct,
    managedBranchMap,
    eligibleManagers,
    handleOpenBranch,
    handleSetBranchFocus,
    handleAssignBranchManager,
    handleCloseBranch,
  } = useCompanyScreen();

  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const isPlanning = game.dayPhase === 'planning';
  const hasIntuitionSkill = company.unlockedPresidentSkills?.includes('skill_intuicao_gestor');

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
        hasUnreadNewspaper={!market.hasReadNewspaperToday}
        pendingQuestsCount={(company.quests || []).filter((q) => q.isCompleted && !q.claimed).length}
        skillPoints={company.presidentSkillPoints || 0}
        dayPhase={game.dayPhase}
        workshiftEndHour={game.workshift.endHour}
        activeMacroShock={market.activeMacroShock && market.activeMacroShock.daysRemaining > 0 ? market.activeMacroShock : null}
        onSetSpeed={handleSetSpeed}
        onSelectTab={handleSelectTab}
        onOpenNewspaper={handleOpenNewspaper}
        onStartDay={handleStartDay}
        onEndDay={handleEndDay}
        onOpenCrisis={handleOpenNewspaper}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />

      <MainContent>
        {/* Telas / Abas Ativas */}
        {game.activeTab === 'office' && (
          <>
            <OfficeUnitSwitcher
              activeView={officeUnitView}
              onChangeView={setOfficeUnitView}
              branchesCount={branches.length}
              maxBranchesAllowed={maxBranchesAllowed}
              hasCrisisBranch={branches.some((b) => b.status === 'crisis')}
              companyLevel={company.level}
            />
            {officeUnitView === 'hq' ? (
              <OfficeSimulationView
                company={company}
                employees={employee.employees}
                currentHour={game.time.hour}
                onSelectEmployee={handleOpenEmployeeModal}
                onBuyWorkstation={handleBuyDesk}
                onRepairWorkstation={handleRepairDesk}
                onOpenRenovations={handleOpenRenovations}
              />
            ) : (
              <BranchManagementHub
                branches={branches}
                companyLevel={company.level}
                cash={finance.cash}
                maxBranchesAllowed={maxBranchesAllowed}
                salesDemandBonusPct={salesDemandBonusPct}
                eligibleManagers={eligibleManagers}
                allEmployees={employee.employees}
                onOpenBranch={handleOpenBranch}
                onChangeFocus={handleSetBranchFocus}
                onAssignManager={handleAssignBranchManager}
                onCloseBranch={handleCloseBranch}
              />
            )}
          </>
        )}

        {game.activeTab === 'finance' && (
          <FinancialLedger
            cash={finance.cash}
            bankLoan={finance.bankLoan}
            monthlyRent={finance.monthlyRent}
            history={finance.history}
            monthRevenue={finance.monthRevenue}
            monthExpenses={finance.monthExpenses}
            delegatedTreasuryManager={employee.employees.find((e) => e.delegatedRole === 'treasury_manager') || null}
            itSupportService={company.itSupportService}
            itSupportOptionId={company.itSupportOptionId}
            taxRate={game.taxRate}
            branchesDailyFixedCost={branchesDailyFixedCost}
            onPayOffLoanChunk={handlePayOffLoanChunk}
            onSetITSupportService={handleSetITSupportService}
            onSelectITOption={handleSetITSupportOption}
          />
        )}

        {game.activeTab === 'employees' && (
          <StaffManagement
            employees={employee.employees}
            candidates={employee.candidates}
            workstations={company.workstations}
            cash={finance.cash}
            hasHRDepartment={Boolean(
              company.departments?.RH ||
              employee.employees.some((e) => e.department === 'RH' && e.status !== 'absent')
            )}
            delegations={company.delegations}
            workshift={game.workshift}
            notifications={game.notifications}
            onUpdateWorkshift={handleUpdateWorkshift}
            onHire={handleHire}
            onFire={handleFire}
            onPromote={handlePromote}
            onAssignLeader={handleAssignLeader}
            onToggleDirective={handleToggleDirective}
            onInteract={handleOpenEmployeeModal}
            onReplenishCandidates={handleReplenishCandidates}
            lastSurveyAverageRating={company.lastSatisfactionSurvey?.averageRating}
            onOpenSatisfactionSurvey={handleOpenSatisfactionSurvey}
            managedBranchMap={managedBranchMap}
          />
        )}

        {game.activeTab === 'products' && (
          <ProductCatalog
            products={company.products}
            cash={finance.cash}
            rawMaterials={company.rawMaterials}
            selectedSupplierId={company.selectedSupplierId}
            delegatedPurchasingManager={employee.employees.find((e) => e.delegatedRole === 'purchasing_manager') || null}
            delegatedProductionSupervisor={employee.employees.find((e) => e.delegatedRole === 'production_supervisor') || null}
            delegatedPricingManager={employee.employees.find((e) => e.delegatedRole === 'pricing_manager') || null}
            patents={company.patents}
            activeResearchId={company.activeResearchId}
            totalRoyaltiesEarned={company.totalRoyaltiesEarned}
            onProduceBatch={handleProduceBatch}
            onUpdateProductPrice={handleUpdateProductPrice}
            onAddNewProduct={handleAddNewProduct}
            onBuyRawMaterials={handleBuyRawMaterials}
            onSetSelectedSupplier={handleSetSelectedSupplier}
            onStartPatentResearch={handleStartPatentResearch}
            onRegisterPatentINPI={handleRegisterPatentINPI}
          />
        )}

        {game.activeTab === 'legal' && (
          <LegalDepartment
            lawsuits={employee.lawsuits}
            employees={employee.employees}
            cash={finance.cash}
            onAssignLawyer={handleAssignLawyer}
            onSimulateHearing={handleSimulateHearing}
            onOpenCourtHearing={handleOpenCourtHearing}
          />
        )}

        {game.activeTab === 'market' && (
          <CompetitorMarket
            competitors={market.competitors}
            portfolio={market.portfolio}
            activeConsulting={market.activeConsulting}
            cash={finance.cash}
            employees={employee.employees}
            tenders={market.tenders}
            activeTenders={market.activeTenders}
            companyReputation={company.reputation}
            totalTakeoverProfitsEarned={market.totalTakeoverProfitsEarned}
            espionageReports={market.espionageReports}
            activeMacroShock={market.activeMacroShock}
            onBuyStock={handleBuyStock}
            onSellStock={handleSellStock}
            onSignConsultingContract={handleSignConsultingContract}
            onCancelConsultingContract={handleCancelConsultingContract}
            onBidPublicTender={handleBidPublicTender}
            onCancelPublicTender={handleCancelPublicTender}
            onTakeoverAsSubsidiary={handleTakeoverAsSubsidiary}
            onMergeCompetitor={handleMergeCompetitor}
            onLiquidateCompetitor={handleLiquidateCompetitor}
            onBuyEspionageReport={handleBuyEspionageReport}
            onOpenNewspaper={handleOpenNewspaper}
          />
        )}

        {game.activeTab === 'marketing' && (
          <MarketingHub
            activeCampaign={company.activeMarketingCampaign}
            delegatedLeaderId={company.marketingDelegatedLeaderId}
            companyCash={finance.cash}
            eligibleLeaders={employee.employees.filter(
              (e) => e.department === 'Vendas' || e.department === 'Geral'
            )}
            onLaunchCampaign={handleLaunchMarketingCampaign}
            onSetDelegation={handleDelegateMarketing}
          />
        )}

        {game.activeTab === 'quests' && (
          <QuestLog
            quests={company.quests}
            onClaimReward={handleClaimQuestReward}
            realDate={todayRealDate}
            companyLevel={company.level}
            currentXp={company.xp}
            xpToNextLevel={company.xpToNextLevel}
          />
        )}

        {game.activeTab === 'cabinet' && (
          <PresidentCabinet
            president={company.president}
            companyLevel={company.level}
            currentXp={company.xp}
            xpToNextLevel={company.xpToNextLevel}
            skillPoints={company.presidentSkillPoints}
            unlockedSkills={company.unlockedPresidentSkills}
            personalCash={company.president.personalCash || 0}
            proLaboreMonthly={company.president.proLaboreMonthly || 0}
            ownedAssets={company.president.personalAssets || []}
            companyCash={finance.cash}
            quests={company.quests}
            realDate={todayRealDate}
            onUnlockSkill={handleUnlockPresidentSkill}
            onSetProLabore={handleSetPresidentProLabore}
            onBuyAsset={handleBuyPersonalAsset}
            onClaimQuestReward={handleClaimQuestReward}
          />
        )}
      </MainContent>

      {/* Modais Globais de Emergência, Diálogo, Fechamento Diário, Reformas e Gazeta */}
      <UrgentAlertModal
        alert={game.activeUrgentAlert}
        onResolveAlert={handleResolveUrgentAlert}
      />

      <DialogueModal
        dialogue={game.activeDialogue}
        hasIntuitionSkill={hasIntuitionSkill}
        onSelectChoice={handleSelectDialogueChoice}
      />

      <OfficeEventModal
        event={game.activeOfficeEvent}
        hasIntuitionSkill={hasIntuitionSkill}
        onSelectChoice={handleResolveOfficeEvent}
      />

      <DayRecapModal
        isOpen={game.dayPhase === 'recap'}
        recapData={game.recapData}
        contamination={market.lastDayContamination}
        onAdvanceDay={handleAdvanceToNextDay}
        onAcceptInquiry={handleAcceptInquiry}
        onRejectInquiry={handleRejectInquiry}
      />

      <MarketNewspaperModal
        isOpen={market.isNewspaperModalOpen}
        onClose={handleCloseNewspaper}
        day={game.time.day}
        news={market.todayNews}
        competitors={market.competitors}
        portfolio={market.portfolio}
        activeMacroShock={market.activeMacroShock}
        onStartDay={isPlanning ? handleStartDay : undefined}
        onGoToMarket={() => handleSelectTab('market')}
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

      <BuyWorkstationModal
        isOpen={isBuyWorkstationModalOpen}
        onClose={handleCloseBuyDesk}
        currentDesksCount={company.workstations.length}
        maxDesksCapacity={company.currentOfficeMaxDesks || company.officeBuilding?.maxDesks || 6}
        cash={finance.cash}
        onConfirmBuy={handleConfirmBuyWorkstation}
        onOpenRenovationModal={handleOpenRenovations}
      />

      <EmployeeInteractionModal
        isOpen={isEmployeeModalOpen}
        onClose={handleCloseEmployeeModal}
        employee={selectedEmployeeForModal}
        companyLevel={company.level}
        companyCash={finance.cash}
        hasBroncaSemCulpa={company.unlockedPresidentSkills?.includes('skill_bronca_sem_culpa')}
        hasCafeTurbinado={company.unlockedPresidentSkills?.includes('skill_cafe_turbinado')}
        onSetDailyTask={handleSetEmployeeDailyTask}
        onSetDelegatedRole={handleSetEmployeeDelegatedRole}
        onTransferDepartment={handleTransferDepartment}
        onGiveFeedback={handleGiveFeedback}
        onPromote={handlePromote}
        onFire={handleFire}
        branches={branches}
        managedBranch={selectedEmployeeForModal ? (managedBranchMap[selectedEmployeeForModal.id] || null) : null}
        onAssignBranchManager={handleAssignBranchManager}
      />

      <CourtHearingModal
        isOpen={!!game.activeCourtHearing}
        onClose={handleCloseCourtHearing}
        hearing={game.activeCourtHearing}
        lawsuit={employee.lawsuits.find((l) => l.id === game.activeCourtHearing?.lawsuitId) || null}
        assignedLawyerEmployee={
          employee.employees.find(
            (e) =>
              e.id ===
              employee.lawsuits.find((l) => l.id === game.activeCourtHearing?.lawsuitId)?.assignedLawyerId
          ) || null
        }
        cash={finance.cash}
        onProposeSettlement={handleProposeSettlement}
        onRejectSettlementAndGoToDefense={handleRejectSettlementAndGoToDefense}
        onSelectDefenseArgument={handleSelectDefenseArgument}
        onExecuteVerdict={handleExecuteCourtVerdict}
      />

      <SatisfactionSurveyModal
        isOpen={isSatisfactionSurveyModalOpen}
        onClose={handleCloseSatisfactionSurvey}
        survey={company.lastSatisfactionSurvey}
        onRunNewSurvey={handleRunNewSatisfactionSurvey}
        onRetaliateFire={handleRetaliateFireEmployee}
        onCynicalTransfer={handleCynicalTransfer}
      />
    </ScreenContainer>
  );
};
