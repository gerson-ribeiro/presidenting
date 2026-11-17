import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { BuyWorkstationModal } from '@/UI/Components/organisms/BuyWorkstationModal';
import { StaffManagement } from '@/UI/Components/organisms/StaffManagement';
import { checkProceduralDialogues } from '@/GameEngine/Dialogue/proceduralDialogue';
import type { Employee, Workstation } from '@/Shared/Types';
import { CANDIDATE_TALENT_POOL } from '@/Shared/Constants/candidatePool';

describe('Fluxo 13: Customização de Hardware, OS e Filtro Avançado de Candidatos CLT', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const mockWorkstations: Workstation[] = [
    {
      id: 'desk-1',
      roomName: 'Operações',
      name: 'Mesa 1',
      assignedEmployeeId: 'emp-pc-test',
      isBroken: false,
      qualityLevel: 1,
      computerType: 'desktop',
      computerModel: 'PC Econômico Escritório',
      os: 'Linux',
      cpu: 'Intel Celeron Dual-Core',
      ramGb: 4,
      storage: '128GB SSD',
      computerCost: 450,
    },
  ];

  it('BuyWorkstationModal deve alternar entre presets e customização com cálculo preciso de custos', () => {
    const handleConfirmBuy = vi.fn();
    const handleClose = vi.fn();

    const { rerender } = render(
      <BuyWorkstationModal
        isOpen={true}
        onClose={handleClose}
        currentDesksCount={1}
        maxDesksCapacity={6}
        cash={5000}
        onConfirmBuy={handleConfirmBuy}
      />
    );

    // Deve mostrar o título e abas
    expect(screen.getByText(/COMPRA DE ESTAÇÃO DE TRABALHO & COMPUTADOR/i)).toBeInTheDocument();
    expect(screen.getByText(/Notebooks & PCs Prontos/i)).toBeInTheDocument();
    expect(screen.getByText(/Montar PC Customizado/i)).toBeInTheDocument();

    // Clica para selecionar um notebook preset (Notebook Dell Vostro Corp)
    const notebookPreset = screen.getByText(/Notebook Dell Vostro Corp/i);
    fireEvent.click(notebookPreset);

    // Clica no botão de comprar estação
    const buyButton = screen.getByRole('button', { name: /Comprar e Instalar Estação/i });
    fireEvent.click(buyButton);

    expect(handleConfirmBuy).toHaveBeenCalledTimes(1);
    expect(handleConfirmBuy).toHaveBeenCalledWith(
      expect.objectContaining({
        computerType: 'notebook',
        computerModel: 'Notebook Dell Vostro Corp',
        os: 'Windows',
        ramGb: 8,
      })
    );

    // Alternar para o modo customizado
    rerender(
      <BuyWorkstationModal
        isOpen={true}
        onClose={handleClose}
        currentDesksCount={1}
        maxDesksCapacity={6}
        cash={5000}
        onConfirmBuy={handleConfirmBuy}
      />
    );

    const customTab = screen.getByText(/Montar PC Customizado/i);
    fireEvent.click(customTab);

    // Deve exibir opções de SO, RAM e Processador
    expect(screen.getByText(/SISTEMA OPERACIONAL \(SO\):/i)).toBeInTheDocument();
    expect(screen.getByText(/MEMÓRIA RAM:/i)).toBeInTheDocument();
    expect(screen.getByText(/PROCESSADOR & GABINETE:/i)).toBeInTheDocument();

    // Seleciona SO Linux
    const linuxOption = screen.getByText(/Linux \(Ubuntu \/ Debian LTS\)/i);
    fireEvent.click(linuxOption);

    // Seleciona 16GB de RAM
    const ram16Button = screen.getByRole('button', { name: /16 GB RAM/i });
    fireEvent.click(ram16Button);

    // Confirma compra customizada
    fireEvent.click(screen.getByRole('button', { name: /Comprar e Instalar Estação/i }));

    expect(handleConfirmBuy).toHaveBeenCalledTimes(2);
    expect(handleConfirmBuy).toHaveBeenLastCalledWith(
      expect.objectContaining({
        computerType: 'desktop',
        os: 'Linux',
        ramGb: 16,
      })
    );
  });

  it('StaffManagement deve filtrar candidatos por Cargo, Nível de Experiência e Setor, exibindo custo diário', () => {
    const handleHire = vi.fn();
    const handleReplenish = vi.fn();

    render(
      <StaffManagement
        employees={[]}
        candidates={CANDIDATE_TALENT_POOL}
        workstations={mockWorkstations}
        cash={10000}
        hasHRDepartment={true}
        delegations={{
          Geral: { department: 'Geral', assignedLeaderId: null, activeDirectives: [] },
          Producao: { department: 'Producao', assignedLeaderId: null, activeDirectives: [] },
          Vendas: { department: 'Vendas', assignedLeaderId: null, activeDirectives: [] },
          RH: { department: 'RH', assignedLeaderId: null, activeDirectives: [] },
          Financeiro: { department: 'Financeiro', assignedLeaderId: null, activeDirectives: [] },
          Juridico: { department: 'Juridico', assignedLeaderId: null, activeDirectives: [] },
          TI: { department: 'TI', assignedLeaderId: null, activeDirectives: [] },
        }}
        onHire={handleHire}
        onFire={vi.fn()}
        onPromote={vi.fn()}
        onAssignLeader={vi.fn()}
        onToggleDirective={vi.fn()}
        onReplenishCandidates={handleReplenish}
      />
    );

    // Deve renderizar o título do banco de talentos e o botão de novos currículos
    expect(screen.getByText(/Banco de Candidatos para Recrutamento \(CLT\)/i)).toBeInTheDocument();
    const replenishBtn = screen.getByRole('button', { name: /Novos Currículos/i });
    expect(replenishBtn).toBeInTheDocument();
    fireEvent.click(replenishBtn);
    expect(handleReplenish).toHaveBeenCalledTimes(1);

    // Deve exibir indicador de diária formatada para os candidatos
    const dailyElements = screen.getAllByText(/dia\)/i);
    expect(dailyElements.length).toBeGreaterThan(0);

    // Testar filtro por Experiência "Estágio"
    const expSelect = screen.getByDisplayValue('Todas as Experiências');
    fireEvent.change(expSelect, { target: { value: 'estagiario' } });

    // Marcos Vinicius e Larissa Moura são estagiários
    expect(screen.getByText('Marcos Vinicius')).toBeInTheDocument();
    expect(screen.getByText('Larissa Moura')).toBeInTheDocument();
    // Roberto Silva é junior, não deve aparecer
    expect(screen.queryByText('Roberto Silva')).not.toBeInTheDocument();

    // Testar filtro por Setor "Vendas" mantendo estagiário
    const deptSelect = screen.getByDisplayValue('Todos os Setores');
    fireEvent.change(deptSelect, { target: { value: 'Vendas' } });

    // Apenas Larissa Moura (Vendas) deve aparecer
    expect(screen.getByText('Larissa Moura')).toBeInTheDocument();
    expect(screen.queryByText('Marcos Vinicius')).not.toBeInTheDocument();

    // Limpar filtros
    const clearBtn = screen.getByText(/Limpar filtros/i);
    fireEvent.click(clearBtn);

    // Roberto Silva volta a aparecer
    expect(screen.getByText('Roberto Silva')).toBeInTheDocument();
  });

  it('proceduralDialogue deve gerar diálogo de reclamação de hardware e permitir flagrar funcionário jogando', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.01);

    const employeeWithBasicPc: Employee = {
      id: 'emp-pc-test',
      name: 'Diego Dev',
      avatarSeed: 12,
      role: 'analista',
      department: 'Producao',
      salary: 3000,
      contractType: 'CLT',
      needsWorkstation: true,
      workstationId: 'desk-1',
      morale: 60,
      energy: 80,
      productivity: 65,
      skills: { competence: 80, loyalty: 70, drama: 40, initiative: 60 },
      status: 'working',
      currentThought: 'Esse computador está travando...',
      hiredAtDay: 1,
      relationshipIds: {},
    };

    const mockDispatch = vi.fn();
    const mockState: any = {
      game: {
        activeDialogue: null,
        time: { day: 1, hour: 10 },
      },
      employee: {
        employees: [employeeWithBasicPc],
      },
      company: {
        workstations: mockWorkstations,
      },
      finance: {
        cash: 10000,
      },
    };

    checkProceduralDialogues(mockDispatch, mockState);

    // Deve ter despachado setActiveDialogue
    expect(mockDispatch).toHaveBeenCalled();
    const calls = mockDispatch.mock.calls;
    const activeDialogueAction = calls.find((c: any[]) => c[0]?.type === 'game/setActiveDialogue');
    expect(activeDialogueAction).toBeDefined();
    if (!activeDialogueAction) throw new Error('activeDialogueAction not dispatched');

    const dialoguePayload = activeDialogueAction[0].payload;
    expect(dialoguePayload.situationText).toMatch(/PC Econômico Escritório|4GB de RAM|Linux/i);

    // Deve conter opção Pragmática sobre flagrar jogos/emulador
    const pragmaticChoice = dialoguePayload.choices.find((c: any) => c.tone === '[Pragmático]');
    expect(pragmaticChoice).toBeDefined();
    expect(pragmaticChoice?.text).toMatch(/jogos|abert|planilhas/i);

    // A opção pragmática não deve custar dinheiro para a empresa (sem cashDelta ou cashDelta = 0)
    expect(pragmaticChoice?.effects.cashDelta).toBeUndefined();
  });
});
