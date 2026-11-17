import React, { useEffect } from 'react';
import { useHelpMode } from '@/Core/Hooks/useHelpMode';
import {
  HelpFloatingContainer,
  HelpToggleButton,
  HelpPopoverOverlay,
  HelpCard,
  HelpCardHeader,
  HelpTitle,
  HelpCategoryBadge,
  HelpDescription,
  HelpCloseButton,
} from './style';
import { HelpCircle, X } from 'lucide-react';

const COMMON_HELP_DICTIONARY: Record<string, { title: string; category: string; description: string }> = {
  cash: {
    title: 'Saldo de Caixa (PJ)',
    category: 'Finanças',
    description: 'Dinheiro líquido disponível na conta da empresa. Usado para pagar salários, aluguel, reformas e matéria-prima. Se ficar negativo, gera risco de falência e moral baixa!',
  },
  prolabore: {
    title: 'Pró-Labore & Patrimônio Pessoal',
    category: 'Executivo',
    description: 'Seu salário pessoal como Presidente. Transferido mensalmente para sua conta PF para comprar itens de luxo particulares.',
  },
  reputation: {
    title: 'Reputação Corporativa',
    category: 'Mercado',
    description: 'O prestígio da sua empresa no mercado. Atrai melhores candidatos CLT, abre portas para licitações de prefeituras e valoriza as ações na bolsa.',
  },
  workstation: {
    title: 'Estação de Trabalho / Mesa',
    category: 'Escritório',
    description: 'Posto físico onde o colaborador trabalha. Sem mesa livre, novos colaboradores não podem ser contratados (regra estrita CLT). Pode estragar e exigir reparo!',
  },
  clock: {
    title: 'Relógio e Expediente',
    category: 'Tempo',
    description: 'Controla a passagem das horas. O expediente encerra pontualmente às 18:00, quando a equipe vai embora e você pode conferir o fechamento diário do caixa.',
  },
};

export const HelpInspector: React.FC = () => {
  const { isHelpMode, toggleHelpMode, activeHelp, showHelp, closeHelp } = useHelpMode();

  useEffect(() => {
    if (!isHelpMode) return;

    const handleDocumentClick = (e: MouseEvent) => {
      // Se clicou no próprio botão de fechar ou no container do help, não intercepta
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-help-ignore="true"]')) return;

      // 1. Elementos com atributo customizado
      const customHelpEl = target.closest('[data-help-title]') as HTMLElement | null;
      if (customHelpEl) {
        e.preventDefault();
        e.stopPropagation();
        showHelp({
          title: customHelpEl.getAttribute('data-help-title') || 'Ajuda',
          description: customHelpEl.getAttribute('data-help-desc') || 'Sem descrição detalhada.',
          category: customHelpEl.getAttribute('data-help-category') || 'Geral',
        });
        return;
      }

      // 2. Reconhecimento inteligente por contexto
      const moneyEl = target.closest('[data-testid="money-display"], .money-display');
      if (moneyEl) {
        e.preventDefault();
        e.stopPropagation();
        showHelp(COMMON_HELP_DICTIONARY.cash);
        return;
      }

      const deskEl = target.closest('.workstation-card, [data-workstation]');
      if (deskEl) {
        e.preventDefault();
        e.stopPropagation();
        showHelp(COMMON_HELP_DICTIONARY.workstation);
        return;
      }

      const navEl = target.closest('button, nav');
      if (navEl && navEl.textContent) {
        e.preventDefault();
        e.stopPropagation();
        showHelp({
          title: `Botão: ${navEl.textContent.trim().slice(0, 30)}`,
          category: 'Interface',
          description: 'Elemento interativo de navegação ou ação executiva. Ao desativar o Modo Ajuda, clicar nele acionará sua respectiva função.',
        });
      }
    };

    document.addEventListener('click', handleDocumentClick, true);
    return () => {
      document.removeEventListener('click', handleDocumentClick, true);
    };
  }, [isHelpMode, showHelp]);

  return (
    <>
      <HelpFloatingContainer data-help-ignore="true">
        <HelpToggleButton
          $isActive={isHelpMode}
          onClick={toggleHelpMode}
          title="Clique para ativar/desativar o Modo Ajuda"
        >
          <HelpCircle size={15} />
          <span>{isHelpMode ? '❓ MODO AJUDA (ATIVO)' : '❓ O que é isso? (Ajuda)'}</span>
        </HelpToggleButton>
      </HelpFloatingContainer>

      {activeHelp && (
        <HelpPopoverOverlay onClick={closeHelp} data-help-ignore="true">
          <HelpCard onClick={(e) => e.stopPropagation()}>
            <HelpCardHeader>
              <div className="flex items-center gap-2">
                <HelpTitle>{activeHelp.title}</HelpTitle>
                {activeHelp.category && (
                  <HelpCategoryBadge>{activeHelp.category}</HelpCategoryBadge>
                )}
              </div>
              <button
                onClick={closeHelp}
                className="text-slate-400 hover:text-white p-1"
                aria-label="Fechar ajuda"
              >
                <X size={16} />
              </button>
            </HelpCardHeader>
            <HelpDescription>{activeHelp.description}</HelpDescription>
            <HelpCloseButton onClick={closeHelp}>Entendido [✕]</HelpCloseButton>
          </HelpCard>
        </HelpPopoverOverlay>
      )}
    </>
  );
};
