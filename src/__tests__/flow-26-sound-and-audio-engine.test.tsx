import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { soundEngine } from '@/GameEngine/Audio/soundEngine';
import type { SoundEffectType } from '@/GameEngine/Audio/soundEngine';
import { TopNavigation } from '@/UI/Components/organisms/TopNavigation';

describe('Fluxo 26: Identidade Sonora Chiptune 8-Bit & Sintetizadores Retrô Cômicos', () => {
  beforeEach(() => {
    localStorage.clear();
    // Restaura configurações padrão
    if (soundEngine.getSettings().isMuted) {
      soundEngine.toggleMute();
    }
    if (soundEngine.getSettings().isMusicEnabled) {
      soundEngine.toggleMusic();
    }
    soundEngine.setSfxVolume(0.7);
    soundEngine.setMusicVolume(0.35);
  });

  afterEach(() => {
    soundEngine.stopMusic();
    vi.restoreAllMocks();
  });

  it('deve gerenciar configurações de áudio (volumes, mute, bgm) e persistência', () => {
    const settings = soundEngine.getSettings();
    expect(settings).toBeDefined();
    expect(settings.isMuted).toBe(false);
    expect(settings.sfxVolume).toBe(0.7);
    expect(settings.musicVolume).toBe(0.35);
    expect(settings.isMusicEnabled).toBe(false);

    // Ajuste de volumes com limitação (clamping) entre 0 e 1
    soundEngine.setSfxVolume(1.5);
    expect(soundEngine.getSettings().sfxVolume).toBe(1.0);

    soundEngine.setSfxVolume(-0.2);
    expect(soundEngine.getSettings().sfxVolume).toBe(0.0);

    soundEngine.setMusicVolume(0.8);
    expect(soundEngine.getSettings().musicVolume).toBe(0.8);

    // Mute toggle
    const muted = soundEngine.toggleMute();
    expect(muted).toBe(true);
    expect(soundEngine.getSettings().isMuted).toBe(true);

    const unmuted = soundEngine.toggleMute();
    expect(unmuted).toBe(false);
    expect(soundEngine.getSettings().isMuted).toBe(false);

    // BGM toggle
    const musicOn = soundEngine.toggleMusic();
    expect(musicOn).toBe(true);
    expect(soundEngine.getSettings().isMusicEnabled).toBe(true);

    const musicOff = soundEngine.toggleMusic();
    expect(musicOff).toBe(false);
    expect(soundEngine.getSettings().isMusicEnabled).toBe(false);
  });

  it('deve executar com segurança todos os 9 efeitos sonoros procedurais mesmo sem Web Audio API nativo no jsdom', () => {
    const effects: SoundEffectType[] = [
      'ka_ching',
      'bip_click',
      'sirene_18h',
      'gole_cafe',
      'error_buzzer',
      'level_up_fanfare',
      'lawsuit_gavel',
      'panic_siren',
      'demissao_choro',
    ];

    effects.forEach((sfx) => {
      // Não deve disparar exceção nem quebrar o fluxo
      expect(() => soundEngine.play(sfx)).not.toThrow();
    });

    // Se estiver mutado, também deve no-op sem erros
    soundEngine.toggleMute();
    effects.forEach((sfx) => {
      expect(() => soundEngine.play(sfx)).not.toThrow();
    });
  });

  it('deve sintetizar e orquestrar osciladores e ganho quando AudioContext estiver mockado', () => {
    const createdOscillators: any[] = [];
    const createdGains: any[] = [];

    const mockOscillator = () => {
      const osc = {
        type: 'sine',
        frequency: {
          setValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      createdOscillators.push(osc);
      return osc;
    };

    const mockGain = () => {
      const gain = {
        gain: {
          setValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
      };
      createdGains.push(gain);
      return gain;
    };

    class MockAudioContext {
      currentTime = 0;
      state = 'running';
      destination = {};
      createOscillator = vi.fn().mockImplementation(mockOscillator);
      createGain = vi.fn().mockImplementation(mockGain);
      resume = vi.fn().mockResolvedValue(undefined);
    }

    (window as any).AudioContext = MockAudioContext;

    // Dispara Ka-Ching (caixa registradora de vendas e lucros)
    soundEngine.play('ka_ching');
    expect(createdOscillators.length).toBeGreaterThan(0);

    // Dispara Sirene das 18h (saída do expediente)
    soundEngine.play('sirene_18h');

    // Dispara Gole de Café (copa da firma)
    soundEngine.play('gole_cafe');

    // Dispara Martelo do TRT (audiência trabalhista)
    soundEngine.play('lawsuit_gavel');

    // Dispara Choro de Demissão
    soundEngine.play('demissao_choro');

    // Inicia e para trilha sonora BGM
    soundEngine.startMusic();
    soundEngine.stopMusic();

    delete (window as any).AudioContext;
  });

  it('deve renderizar o widget de áudio no TopNavigation e permitir mutar e ativar BGM com clique', () => {
    const onSelectTab = vi.fn();
    const onSetSpeed = vi.fn();
    const onOpenNewspaper = vi.fn();

    render(
      <TopNavigation
        companyName="Pixel Corp S.A."
        companyLevel={2}
        cash={25000}
        totalDebt={10000}
        time={{ day: 5, hour: 14, month: 1, year: 2026, totalDays: 5 }}
        speed={1}
        activeTab="office"
        onSetSpeed={onSetSpeed}
        onSelectTab={onSelectTab}
        onOpenNewspaper={onOpenNewspaper}
      />
    );

    // Verifica presença dos botões de controle de som
    const muteBtn = screen.getByLabelText(/Controle de Som Mudo/i);
    const bgmBtn = screen.getByLabelText(/Controle de Trilha Sonora Chiptune/i);

    expect(muteBtn).toBeDefined();
    expect(bgmBtn).toBeDefined();
    expect(muteBtn.textContent).toContain('SFX');
    expect(bgmBtn.textContent).toContain('BGM');

    // Clica para mutar
    fireEvent.click(muteBtn);
    expect(soundEngine.getSettings().isMuted).toBe(true);
    expect(muteBtn.textContent).toContain('MUDO');

    // Clica para desmutar
    fireEvent.click(muteBtn);
    expect(soundEngine.getSettings().isMuted).toBe(false);
    expect(muteBtn.textContent).toContain('SFX');

    // Clica para ligar música
    fireEvent.click(bgmBtn);
    expect(soundEngine.getSettings().isMusicEnabled).toBe(true);
    expect(bgmBtn.textContent).toContain('BGM ON');

    // Clica para desligar música
    fireEvent.click(bgmBtn);
    expect(soundEngine.getSettings().isMusicEnabled).toBe(false);
    expect(bgmBtn.textContent).toContain('BGM');
  });

  it('deve emitir feedback sonoro (bip_click) ao navegar entre abas do jogo', () => {
    const playSpy = vi.spyOn(soundEngine, 'play');
    const onSelectTab = vi.fn();

    render(
      <TopNavigation
        companyName="Pixel Corp S.A."
        companyLevel={1}
        cash={15000}
        totalDebt={5000}
        time={{ day: 1, hour: 9, month: 1, year: 2026, totalDays: 1 }}
        speed={1}
        activeTab="office"
        onSetSpeed={vi.fn()}
        onSelectTab={onSelectTab}
      />
    );

    const financeTab = screen.getByRole('button', { name: /Finanças/i });
    fireEvent.click(financeTab);

    expect(playSpy).toHaveBeenCalledWith('bip_click');
    expect(onSelectTab).toHaveBeenCalledWith('finance');
  });
});
