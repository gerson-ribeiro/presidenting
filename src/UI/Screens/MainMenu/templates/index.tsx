import React from 'react';
import {
  MainMenuContainer,
  StarField,
  CitySkyline,
  LogoSection,
  LogoTitle,
  MenuCard,
  MenuOptionButton,
} from './style';
import { PixelModal } from '@/UI/Components/atom/PixelModal';
import { PixelButton } from '@/UI/Components/atom/PixelButton';
import { useMainMenu } from '../hooks/useMainMenu';
import { Play, RotateCcw, BookOpen, Trash2, Award, ShieldAlert, DollarSign, Clock } from 'lucide-react';

export const MainMenuTemplate: React.FC = () => {
  const {
    hasSaveGame,
    isManualOpen,
    handleNewGame,
    handleContinueGame,
    handleToggleManual,
    handleClearSave,
  } = useMainMenu();

  return (
    <MainMenuContainer>
      <StarField />
      <CitySkyline />

      {/* Top Banner / Logo */}
      <LogoSection>
        <div className="flex items-center gap-2 mb-2 font-pixel text-[10px] text-sky-400 bg-sky-950/80 px-3 py-1 border border-sky-500/60 uppercase">
          <Award size={14} /> Simulador Sandbox Corporativo Brasileiro CLT
        </div>
        <LogoTitle>PRESIDENTING</LogoTitle>
        <p className="font-screen text-xs sm:text-sm text-slate-300 mt-2 max-w-lg">
          Lidere sua empresa na selva tributária, evite processos na Justiça do Trabalho e não quebre com o empréstimo do banco!
        </p>
      </LogoSection>

      {/* Central Menu Card */}
      <MenuCard>
        <MenuOptionButton $variant="gold" onClick={handleNewGame}>
          <Play size={16} /> Novo Jogo (Criar Empresa)
        </MenuOptionButton>

        <MenuOptionButton
          $variant="cyan"
          onClick={handleContinueGame}
          disabled={!hasSaveGame}
          title={hasSaveGame ? 'Carregar partida salva' : 'Nenhum jogo salvo encontrado'}
        >
          <RotateCcw size={16} /> Continuar Jogo Salvo
        </MenuOptionButton>

        <MenuOptionButton $variant="slate" onClick={handleToggleManual}>
          <BookOpen size={16} /> Manual do Presidente (Regras)
        </MenuOptionButton>

        {hasSaveGame && (
          <div className="pt-2 border-t border-slate-700/60 flex justify-center">
            <button
              onClick={handleClearSave}
              className="font-screen text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Trash2 size={12} /> Apagar dados do jogo salvo
            </button>
          </div>
        )}
      </MenuCard>

      {/* Footer Disclaimer */}
      <div className="z-10 text-center font-screen text-[11px] text-slate-400 max-w-xl">
        Inspirado no dia a dia da consolidação das leis do trabalho (Decreto-Lei nº 5.452/1943), bancos brasileiros e fofocas corporativas.
      </div>

      {/* Manual Modal */}
      <PixelModal
        isOpen={isManualOpen}
        onClose={handleToggleManual}
        title="MANUAL OFICIAL DO PRESIDENTE - DIRETRIZES CORPORATIVAS"
        borderColor="#eab308"
        maxWidth="680px"
      >
        <div className="flex flex-col gap-4 text-slate-200">
          <div className="p-3 bg-amber-950/40 border border-amber-600/60 flex items-start gap-3">
            <ShieldAlert size={20} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-pixel text-xs text-amber-300 uppercase">
                Bem-vindo à Cadeira da Presidência!
              </h4>
              <p className="font-screen text-xs text-slate-300 mt-1">
                Aqui você não é apenas um gestor de números. Você comanda pessoas de carne, osso e muitas peculiaridades sob a rigorosa legislação trabalhista brasileira (CLT).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 bg-slate-900 border border-slate-700">
              <span className="font-pixel text-[10px] text-sky-400 flex items-center gap-1.5 mb-1">
                <Clock size={14} /> CICLO DE EXPEDIENTE
              </span>
              <p className="font-screen text-[11px] text-slate-300">
                Você inicia no modo de Planejamento. Clique em <strong>&ldquo;Iniciar Expediente&rdquo;</strong> para liberar as atividades e vendas. Ao fim do dia, analise o balanço no fechamento diário.
              </p>
            </div>

            <div className="p-3 bg-slate-900 border border-slate-700">
              <span className="font-pixel text-[10px] text-emerald-400 flex items-center gap-1.5 mb-1">
                <DollarSign size={14} /> DÍVIDA BANCÁRIA
              </span>
              <p className="font-screen text-[11px] text-slate-300">
                A empresa inicia com R$ 50.000 de empréstimo bancário em 36 parcelas de R$ 2.450. Se o caixa ficar negativo, juros compostos comem seu capital diariamente.
              </p>
            </div>

            <div className="p-3 bg-slate-900 border border-slate-700">
              <span className="font-pixel text-[10px] text-purple-400 flex items-center gap-1.5 mb-1">
                ⚖️ REGRAS CLT & JUSTIÇA
              </span>
              <p className="font-screen text-[11px] text-slate-300">
                Salários devem ser pagos até o 5º dia útil. Demissões arbitrárias ou abusos de moral geram processos na Justiça do Trabalho com riscos de penhora judicial.
              </p>
            </div>

            <div className="p-3 bg-slate-900 border border-slate-700">
              <span className="font-pixel text-[10px] text-amber-400 flex items-center gap-1.5 mb-1">
                👥 DELEGAÇÃO DE LIDERANÇA
              </span>
              <p className="font-screen text-[11px] text-slate-300">
                Ao promover colaboradores para Coordenador, Supervisor ou Gerente, delegue metas autônomas de produção e vendas para eles tocarem os setores.
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <PixelButton variant="primary" size="sm" onClick={handleToggleManual}>
              Entendido, Senhor Presidente!
            </PixelButton>
          </div>
        </div>
      </PixelModal>
    </MainMenuContainer>
  );
};
