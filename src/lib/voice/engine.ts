"use client";

const AMBIENT_URL = "/audio/crowd.mp3";

class VoiceEngine {
  private ctx: AudioContext | null = null;
  private announcerGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private lowBump: BiquadFilterNode | null = null;
  private highPass: BiquadFilterNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private ambientEl: HTMLAudioElement | null = null;
  private ambientSource: MediaElementAudioSourceNode | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private playbackTimeout: number | null = null;
  private speechPoll: number | null = null;
  private speakToken = 0;
  private ambientEnabled = false;
  isSpeaking = false;
  onStateChange: ((speaking: boolean) => void) | null = null;

  private setSpeaking(next: boolean) {
    this.isSpeaking = next;
    this.onStateChange?.(next);
  }

  private clearPlaybackTimeout() {
    if (this.playbackTimeout) {
      window.clearTimeout(this.playbackTimeout);
      this.playbackTimeout = null;
    }
  }

  private clearSpeechPoll() {
    if (this.speechPoll) {
      window.clearInterval(this.speechPoll);
      this.speechPoll = null;
    }
  }

  private monitorSpeechSynthesis() {
    if (typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    this.clearSpeechPoll();
    this.speechPoll = window.setInterval(() => {
      const synth = window.speechSynthesis;
      if (!synth.speaking && !synth.pending) {
        this.clearSpeechPoll();
        if (this.isSpeaking) {
          this.duckAmbient(false);
          this.setSpeaking(false);
          this.activeUtterance = null;
        }
      }
    }, 200);
  }

  private async ensureContext() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.announcerGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();
      this.highPass = this.ctx.createBiquadFilter();
      this.highPass.type = "highpass";
      this.highPass.frequency.value = 100;

      this.lowBump = this.ctx.createBiquadFilter();
      this.lowBump.type = "peaking";
      this.lowBump.frequency.value = 120;
      this.lowBump.gain.value = 5;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-24, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(30, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(12, this.ctx.currentTime);

      this.highPass
        .connect(this.lowBump)
        .connect(this.compressor)
        .connect(this.announcerGain)
        .connect(this.ctx.destination);

      this.ambientGain.gain.value = 0.5;
      this.ambientGain.connect(this.ctx.destination);
    }

    if (this.ctx?.state === "suspended") {
      await this.ctx.resume();
    }
  }

  private duckAmbient(duck: boolean) {
    if (!this.ctx || !this.ambientGain) return;
    const target = duck ? 0.15 : 0.5;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.linearRampToValueAtTime(target, now + 0.4);
  }

  async setAmbientEnabled(enabled: boolean) {
    this.ambientEnabled = enabled;
    if (!enabled) {
      this.stopAmbient();
      return;
    }
    await this.ensureAmbient();
  }

  private async ensureAmbient() {
    if (!this.ctx || !this.ambientGain) return;
    if (!this.ambientEl) {
      this.ambientEl = new Audio(AMBIENT_URL);
      this.ambientEl.loop = true;
      this.ambientEl.crossOrigin = "anonymous";
      this.ambientSource = this.ctx.createMediaElementSource(this.ambientEl);
      this.ambientSource.connect(this.ambientGain);
    }
    try {
      await this.ambientEl.play();
    } catch {
      // Ignore autoplay failures; user gesture will retry on next play.
    }
  }

  private stopAmbient() {
    if (this.ambientEl) {
      this.ambientEl.pause();
      this.ambientEl.currentTime = 0;
    }
  }

  speakWithDevice(text: string) {
    if (!text || typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    this.stop();
    this.duckAmbient(false);
    this.setSpeaking(true);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => {
      this.clearSpeechPoll();
      this.setSpeaking(false);
      this.activeUtterance = null;
    };
    utterance.onerror = () => {
      this.clearSpeechPoll();
      this.setSpeaking(false);
      this.activeUtterance = null;
    };
    this.activeUtterance = utterance;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    this.monitorSpeechSynthesis();
  }

  async playFromArrayBuffer(arrayBuffer: ArrayBuffer) {
    if (!arrayBuffer || typeof window === "undefined") return;
    await this.ensureContext();
    if (this.ambientEnabled) {
      await this.ensureAmbient();
    } else {
      this.stopAmbient();
    }

    this.stop();
    const token = ++this.speakToken;

    let decoded: AudioBuffer;
    try {
      decoded = await this.ctx!.decodeAudioData(arrayBuffer.slice(0));
    } catch {
      this.duckAmbient(false);
      this.setSpeaking(false);
      return;
    }

    if (token !== this.speakToken || !this.highPass) return;

    this.duckAmbient(true);
    this.setSpeaking(true);

    const source = this.ctx!.createBufferSource();
    source.buffer = decoded;
    source.connect(this.highPass);
    source.onended = () => {
      this.clearPlaybackTimeout();
      this.duckAmbient(false);
      this.setSpeaking(false);
      this.activeSource = null;
    };
    this.activeSource = source;

    const durationMs = Math.max(0, decoded.duration * 1000);
    this.clearPlaybackTimeout();
    this.playbackTimeout = window.setTimeout(() => {
      if (this.activeSource === source) {
        this.duckAmbient(false);
        this.setSpeaking(false);
        this.activeSource = null;
      }
      this.clearPlaybackTimeout();
    }, durationMs + 250);

    source.start();
  }

  stop() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (this.activeSource) {
      try {
        this.activeSource.stop();
      } catch {
        // Ignore if already stopped.
      }
      this.activeSource = null;
    }
    this.speakToken += 1;
    if (typeof window !== "undefined") {
      this.clearPlaybackTimeout();
      this.clearSpeechPoll();
    }
    this.duckAmbient(false);
    this.setSpeaking(false);
  }
}

let engine: VoiceEngine | null = null;

export function getVoiceEngine() {
  if (!engine) engine = new VoiceEngine();
  return engine;
}
