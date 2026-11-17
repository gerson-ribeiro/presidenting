import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import gameReducer from '@/Core/Redux/slices/gameSlice';
import companyReducer from '@/Core/Redux/slices/companySlice';
import financeReducer from '@/Core/Redux/slices/financeSlice';
import employeeReducer, {
  fireEmployee,
  transferEmployeeDepartment,
  triggerEmployeeArrivals,
  updateEmployeeStatus,
} from '@/Core/Redux/slices/employeeSlice';
import marketReducer from '@/Core/Redux/slices/marketSlice';
import { generateSatisfactionSurvey, getCynicalTransferDepartment } from '@/GameEngine/Satisfaction/satisfactionEngine';
import { SatisfactionSurveyModal } from '@/UI/Components/organisms/SatisfactionSurveyModal';
import { OfficeSimulationView } from '@/UI/Components/organisms/OfficeSimulationView';
import type { Employee, SatisfactionSurveyReport } from '@/Shared/Types';

const createTestStore = () =>
  configureStore({
    reducer: {
      game: gameReducer,
      company: companyReducer,
      finance: financeReducer,
      employee: employeeReducer,
      market: marketReducer,
    },
  });

describe('Fluxo 22: Pesquisa de Satisfação, Canalhices Patronais & Atrasos/Faltas', () => {
  it('deve gerar relatório de pesquisa de satisfação refletindo condições reais da empresa', () => {
    const store = createTestStore();
    const survey = generateSatisfactionSurvey(store.getState());

    expect(survey).toBeDefined();
    expect(survey.totalResponses).toBeGreaterThan(0);
    expect(survey.averageRating).toBeGreaterThanOrEqual(1);
    expect(survey.averageRating).toBeLessThanOrEqual(10);
    expect(['Excelente Clima', 'Estável com Reclamações', 'Clima Tóxico & Alto Risco']).toContain(survey.generalVerdict);

    survey.responses.forEach((resp) => {
      expect(resp.feedbackText).toBeTruthy();
      expect(resp.suggestedImprovement).toBeTruthy();
      expect(resp.rating).toBeGreaterThanOrEqual(1);
      expect(resp.rating).toBeLessThanOrEqual(10);
    });
  });

  it('deve atribuir nota 1 ou 2 e fala de castigo para colaborador que sofreu transferência punitiva', () => {
    const store = createTestStore();
    const emp = store.getState().employee.employees[0];

    store.dispatch(
      transferEmployeeDepartment({
        employeeId: emp.id,
        department: 'Juridico',
        isCynicalPunishment: true,
      })
    );

    const updatedEmp = store.getState().employee.employees.find((e) => e.id === emp.id)!;
    expect(updatedEmp.isPunishedTransfer).toBe(true);
    expect(updatedEmp.department).toBe('Juridico');
    expect(updatedEmp.currentThought).toContain('Você estava infeliz no outro setor, te mudei pra esse pra ver se você se adapta!');

    const survey = generateSatisfactionSurvey(store.getState());
    const punishedResponse = survey.responses.find((r) => r.employeeId === emp.id)!;

    expect(punishedResponse.rating).toBeLessThanOrEqual(2);
    expect(punishedResponse.category).toBe('chefia_toxica');
    expect(punishedResponse.feedbackText).toContain('Você estava infeliz no outro setor');
    expect(punishedResponse.isPunished).toBe(true);
  });

  it('deve sugerir departamento incompatível ou oposto via getCynicalTransferDepartment', () => {
    const emp: Employee = {
      id: 'test-1',
      name: 'Dev Cansado',
      avatarSeed: 1,
      role: 'analista',
      department: 'TI',
      dislikedDepartment: 'Vendas',
      salary: 3000,
      contractType: 'CLT',
      needsWorkstation: true,
      workstationId: 'desk-1',
      morale: 50,
      energy: 50,
      productivity: 50,
      skills: { competence: 70, loyalty: 70, drama: 20, initiative: 40 },
      status: 'working',
      currentThought: 'Codando...',
      hiredAtDay: 1,
      relationshipIds: {},
    };

    const targetDept = getCynicalTransferDepartment(emp);
    expect(targetDept).toBe('Vendas');
  });

  it('deve executar demissão por retaliação disparando ação trabalhista no TRT por perseguicao_satisfacao', () => {
    const store = createTestStore();
    const emp = store.getState().employee.employees[0];

    store.dispatch(
      fireEmployee({
        employeeId: emp.id,
        dismissalType: 'sem_justa_causa',
        reason: 'Demissão retaliatória pós pesquisa de clima',
        forceLawsuit: true,
        claimCategory: 'perseguicao_satisfacao',
      })
    );

    expect(store.getState().employee.employees.some((e) => e.id === emp.id)).toBe(false);
    const lawsuit = store.getState().employee.lawsuits.find((l) => l.employeeId === emp.id);
    expect(lawsuit).toBeDefined();
    expect(lawsuit?.claimCategory).toBe('perseguicao_satisfacao');
    expect(lawsuit?.claimedAmount).toBeGreaterThan(0);
  });

  it('deve disparar estados late ou absent durante a chegada matinal de colaboradores punidos', () => {
    const store = createTestStore();
    const emp = store.getState().employee.employees[0];

    // Simula funcionário sob castigo
    store.dispatch(
      transferEmployeeDepartment({
        employeeId: emp.id,
        department: 'RH',
        isCynicalPunishment: true,
      })
    );

    // Força moral muito baixa
    store.dispatch(
      updateEmployeeStatus({
        employeeId: emp.id,
        status: 'not_arrived',
      })
    );

    // Mock do Math.random para cair em 'absent' (< 0.25)
    const spyMath = vi.spyOn(Math, 'random').mockReturnValue(0.10);
    store.dispatch(triggerEmployeeArrivals());

    let stateEmp = store.getState().employee.employees.find((e) => e.id === emp.id)!;
    expect(stateEmp.status).toBe('absent');
    expect(stateEmp.absentDaysCount).toBeGreaterThanOrEqual(1);
    expect(stateEmp.currentThought).toContain('atestado médico');

    // Mock do Math.random para cair em 'late' (< 0.60)
    store.dispatch(updateEmployeeStatus({ employeeId: emp.id, status: 'not_arrived' }));
    spyMath.mockReturnValue(0.40);
    store.dispatch(triggerEmployeeArrivals());

    stateEmp = store.getState().employee.employees.find((e) => e.id === emp.id)!;
    expect(stateEmp.status).toBe('late');
    expect(stateEmp.currentThought).toContain('atraso');

    spyMath.mockRestore();
  });

  it('deve renderizar SatisfactionSurveyModal com notas, queixas e ações de canalhice', () => {
    const mockSurvey: SatisfactionSurveyReport = {
      id: 'survey-1',
      day: 5,
      averageRating: 3.5,
      totalResponses: 2,
      generalVerdict: 'Clima Tóxico & Alto Risco',
      responses: [
        {
          employeeId: 'emp-1',
          employeeName: 'Roberto Silva',
          avatarSeed: 1,
          role: 'auxiliar',
          department: 'Producao',
          rating: 2,
          category: 'computador',
          feedbackText: 'Meu computador de 4GB com Linux vive engasgando!',
          suggestedImprovement: 'Adquira PCs com mais memória RAM.',
        },
        {
          employeeId: 'emp-2',
          employeeName: 'Juliana Costa',
          avatarSeed: 2,
          role: 'assistente',
          department: 'Vendas',
          rating: 9,
          category: 'geral',
          feedbackText: 'Ambiente maravilhoso e metas claras.',
          suggestedImprovement: 'Mantenha o bom trabalho!',
        },
      ],
    };

    const handleRunNew = vi.fn();
    const handleRetaliate = vi.fn();
    const handleCynical = vi.fn();

    render(
      <SatisfactionSurveyModal
        isOpen={true}
        onClose={vi.fn()}
        survey={mockSurvey}
        onRunNewSurvey={handleRunNew}
        onRetaliateFire={handleRetaliate}
        onCynicalTransfer={handleCynical}
      />
    );

    expect(screen.getByText(/Pesquisa de Clima Organizacional/i)).toBeInTheDocument();
    expect(screen.getAllByText(/3.5/)[0]).toBeInTheDocument();
    expect(screen.getByText(/CLIMA TÓXICO/i)).toBeInTheDocument();
    expect(screen.getByText('Roberto Silva')).toBeInTheDocument();
    expect(screen.getByText(/Meu computador de 4GB com Linux vive engasgando!/i)).toBeInTheDocument();

    // Botões de ação devem estar visíveis com escrita neutra
    const fireBtns = screen.getAllByText(/^Demitir$/i);
    expect(fireBtns[0]).toBeInTheDocument();
    fireEvent.click(fireBtns[0]);
    expect(handleRetaliate).toHaveBeenCalledWith('emp-1');

    const cynicalBtns = screen.getAllByText(/^Mudar de Setor$/i);
    expect(cynicalBtns[0]).toBeInTheDocument();
    fireEvent.click(cynicalBtns[0]);

    // O modal deve exibir a frase cínica de chefe tóxico
    expect(
      screen.getByText(/Você estava infeliz no outro setor, te mudei pra esse pra ver se você se adapta!/i)
    ).toBeInTheDocument();

    // Escolhe novo setor
    const jogaremTI = screen.getByText('Jogar em TI');
    fireEvent.click(jogaremTI);
    expect(handleCynical).toHaveBeenCalledWith('emp-1', 'TI');
  });

  it('deve renderizar badges de ATESTADO 🩺 e ATRASADO ⏰ no OfficeSimulationView', () => {
    const store = createTestStore();
    const company = store.getState().company;

    const employeesWithStates: Employee[] = [
      {
        id: 'emp-1',
        name: 'Roberto Faltoso',
        avatarSeed: 1,
        role: 'auxiliar',
        department: 'Producao',
        salary: 1800,
        contractType: 'CLT',
        needsWorkstation: true,
        workstationId: 'desk-1',
        morale: 20,
        energy: 40,
        productivity: 30,
        skills: { competence: 60, loyalty: 40, drama: 50, initiative: 30 },
        status: 'absent',
        currentThought: 'Mandei atestado médico hoje.',
        hiredAtDay: 1,
        relationshipIds: {},
      },
      {
        id: 'emp-2',
        name: 'Juliana Atrasada',
        avatarSeed: 2,
        role: 'assistente',
        department: 'Vendas',
        salary: 2200,
        contractType: 'CLT',
        needsWorkstation: true,
        workstationId: 'desk-2',
        morale: 30,
        energy: 60,
        productivity: 40,
        skills: { competence: 70, loyalty: 50, drama: 40, initiative: 40 },
        status: 'late',
        currentThought: 'Chegando com mais de 1 hora de atraso...',
        hiredAtDay: 1,
        relationshipIds: {},
      },
    ];

    render(
      <OfficeSimulationView
        company={company}
        employees={employeesWithStates}
        currentHour={9}
        onSelectEmployee={vi.fn()}
      />
    );

    expect(screen.getByText(/ATESTADO 🩺/i)).toBeInTheDocument();
    expect(screen.getByText(/Faltou \(Atestado Médico\)/i)).toBeInTheDocument();

    expect(screen.getByText(/ATRASADO ⏰/i)).toBeInTheDocument();
    expect(screen.getByText(/Chegada Tardia/i)).toBeInTheDocument();
  });
});
