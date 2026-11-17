/**
 * Motor de Áudio Procedural 8-Bit Chiptune & Sintetizadores Retrô
 * Gera efeitos sonoros cômicos e trilhas sonoras sintetizadas em tempo real via Web Audio API.
 * Sem arquivos externos pesados, 100% procedural, leve e nostálgico.
 */

export type SoundEffectType =
  | 'ka_ching'
  | 'bip_click'
  | 'sirene_18h'
  | 'gole_cafe'
  | 'error_buzzer'
  | 'level_up_fanfare'
  | 'lawsuit_gavel'
  | 'panic_siren'
  | 'demissao_choro';

export interface AudioSettings {
  isMuted: boolean;
  sfxVolume: number; // 0 a 1
  musicVolume: number; // 0 a 1
  isMusicEnabled: boolean;
}

const STORAGE_KEY = 'presidenting_audio_settings_v1';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicInterval: number | null = null;
  private isMusicPlaying: boolean = false;

  private settings: AudioSettings = {
    isMuted: false,
    sfxVolume: 0.7,
    musicVolume: 0.35,
    isMusicEnabled: false, // Inicia desligada por cortesia, jogador liga no botão
  };

  constructor() {
    this.loadSettings();
  }

  private loadSettings() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          this.settings = { ...this.settings, ...JSON.parse(saved) };
        }
      }
    } catch {
      // Ignora erro de storage
    }
  }

  public saveSettings() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
      }
    } catch {
      // Ignora
    }
  }

  private initContext() {
    if (this.ctx) return;
    if (typeof window === 'undefined') return;

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    try {
      this.ctx = new AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyVolumes();
    } catch {
      this.ctx = null;
    }
  }

  private applyVolumes() {
    if (!this.masterGain || !this.sfxGain || !this.musicGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const masterVal = this.settings.isMuted ? 0 : 1;
    this.masterGain.gain.setValueAtTime(masterVal, now);
    this.sfxGain.gain.setValueAtTime(this.settings.sfxVolume, now);
    this.musicGain.gain.setValueAtTime(this.settings.musicVolume, now);
  }

  public resume() {
    this.initContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public toggleMute(): boolean {
    this.settings.isMuted = !this.settings.isMuted;
    this.applyVolumes();
    this.saveSettings();
    return this.settings.isMuted;
  }

  public setSfxVolume(vol: number) {
    this.settings.sfxVolume = Math.max(0, Math.min(1, vol));
    this.applyVolumes();
    this.saveSettings();
  }

  public setMusicVolume(vol: number) {
    this.settings.musicVolume = Math.max(0, Math.min(1, vol));
    this.applyVolumes();
    this.saveSettings();
  }

  public toggleMusic(): boolean {
    this.settings.isMusicEnabled = !this.settings.isMusicEnabled;
    this.saveSettings();
    if (this.settings.isMusicEnabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
    return this.settings.isMusicEnabled;
  }

  /**
   * Executa um efeito sonoro procedural cômico
   */
  public play(sfx: SoundEffectType) {
    if (this.settings.isMuted) return;
    this.resume();
    if (!this.ctx || !this.sfxGain) return;

    try {
      switch (sfx) {
        case 'ka_ching':
          this.soundKaChing();
          break;
        case 'bip_click':
          this.soundBipClick();
          break;
        case 'sirene_18h':
          this.soundSirene18h();
          break;
        case 'gole_cafe':
          this.soundGoleCafe();
          break;
        case 'error_buzzer':
          this.soundErrorBuzzer();
          break;
        case 'level_up_fanfare':
          this.soundLevelUpFanfare();
          break;
        case 'lawsuit_gavel':
          this.soundLawsuitGavel();
          break;
        case 'panic_siren':
          this.soundPanicSiren();
          break;
        case 'demissao_choro':
          this.soundDemissaoChoro();
          break;
      }
    } catch {
      // Ignora erros de áudio em ambientes restritos
    }
  }

  // ==========================================
  // DESIGN SONORO RETRÔ CHIPTUNE CÔMICO
  // ==========================================

  /**
   * Ka-Ching! Som clássico de caixa registradora nostálgica
   * Arpeggio rápido em onda quadrada + decaimento brilhante
   */
  private soundKaChing() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const notes = [987.77, 1318.51, 1975.53, 2637.02]; // B5, E6, B6, E7
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0.18, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.22);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.23);
    });
  }

  /**
   * Bip! Som curto 8-bit para cliques de menu e botões
   */
  private soundBipClick() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.04);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  /**
   * Sirene das 18:00! Apito cômico de fim de expediente / corre que acabou
   */
  private soundSirene18h() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    // Tom 1 agudo, Tom 2 grave, Tom 3 agudo (estilo apito de trem/fábrica)
    const tones = [
      { f: 880, start: 0, dur: 0.25 },
      { f: 659.25, start: 0.25, dur: 0.25 },
      { f: 880, start: 0.50, dur: 0.40 },
    ];

    tones.forEach((t) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(t.f, now + t.start);

      gain.gain.setValueAtTime(0.25, now + t.start);
      gain.gain.linearRampToValueAtTime(0.25, now + t.start + t.dur - 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t.start + t.dur);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + t.start);
      osc.stop(now + t.start + t.dur);
    });
  }

  /**
   * Gole de Café! Efeito cômico de canudo / borbulha na copa
   */
  private soundGoleCafe() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const pitches = [320, 480, 600, 720, 850];
    pitches.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);

      gain.gain.setValueAtTime(0.15, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.07);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.08);
    });
  }

  /**
   * Sad Trombone / Error Buzzer: som cômico de falha ("wah-wah-wah-waaaah")
   */
  private soundErrorBuzzer() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const notes = [
      { f: 233.08, dur: 0.20 }, // Bb3
      { f: 220.00, dur: 0.20 }, // A3
      { f: 207.65, dur: 0.20 }, // Ab3
      { f: 196.00, dur: 0.45 }, // G3 (com vibrato triste)
    ];

    let t = now;
    notes.forEach((n, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.f, t);

      // Vibrato na última nota
      if (idx === notes.length - 1) {
        osc.frequency.linearRampToValueAtTime(n.f - 12, t + n.dur);
      }

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + n.dur);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(t);
      osc.stop(t + n.dur);
      t += n.dur;
    });
  }

  /**
   * Fanfarra Triunfante 8-Bit de Level Up e Conquistas
   */
  private soundLevelUpFanfare() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const fanfare = [
      { f: 523.25, dur: 0.10 }, // C5
      { f: 659.25, dur: 0.10 }, // E5
      { f: 783.99, dur: 0.10 }, // G5
      { f: 1046.50, dur: 0.35 }, // C6
    ];

    let t = now;
    fanfare.forEach((n) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(n.f, t);

      gain.gain.setValueAtTime(0.20, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + n.dur);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(t);
      osc.stop(t + n.dur);
      t += n.dur;
    });
  }

  /**
   * Martelo do Juiz / TRT Audiência
   */
  private soundLawsuitGavel() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    [0, 0.22].forEach((offset) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now + offset);
      osc.frequency.exponentialRampToValueAtTime(45, now + offset + 0.12);

      gain.gain.setValueAtTime(0.40, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    });
  }

  /**
   * Sirene de Pânico / Alerta Urgente / Crise Macroeconômica
   */
  private soundPanicSiren() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(700, now);
    osc.frequency.linearRampToValueAtTime(1200, now + 0.15);
    osc.frequency.linearRampToValueAtTime(700, now + 0.30);
    osc.frequency.linearRampToValueAtTime(1200, now + 0.45);
    osc.frequency.linearRampToValueAtTime(500, now + 0.60);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.65);
  }

  /**
   * Violino Triste / Choro de Demissão CLT
   */
  private soundDemissaoChoro() {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.linearRampToValueAtTime(240, now + 0.55);

    gain.gain.setValueAtTime(0.20, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.60);
  }

  // ==========================================
  // TRILHA PROCEDURAL CHIPTUNE (BGM LOOP)
  // ==========================================

  public startMusic() {
    if (this.isMusicPlaying) return;
    this.resume();
    if (!this.ctx || !this.musicGain) return;
    this.isMusicPlaying = true;

    // Arpeggio corporativo chiptune minimalista (estilo Game Boy / SimCity retro)
    const chords = [
      [261.63, 329.63, 392.00, 523.25], // C maior
      [220.00, 261.63, 329.63, 440.00], // A menor
      [174.61, 220.00, 261.63, 349.23], // F maior
      [196.00, 246.94, 293.66, 392.00], // G maior
    ];

    let chordIdx = 0;
    let step = 0;

    const playStep = () => {
      if (!this.isMusicPlaying || !this.ctx || !this.musicGain || this.settings.isMuted) return;

      const now = this.ctx.currentTime;
      const currentChord = chords[chordIdx];
      const freq = currentChord[step % currentChord.length];

      // Nota melódica suave
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + 0.20);

      step++;
      if (step >= 8) {
        step = 0;
        chordIdx = (chordIdx + 1) % chords.length;
      }
    };

    this.musicInterval = window.setInterval(playStep, 220);
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const soundEngine = new SoundEngine();
