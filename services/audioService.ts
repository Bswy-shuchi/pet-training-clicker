
import { SoundType } from '../types';

class AudioService {
  private ctx: AudioContext | null = null;
  private buffers: Map<SoundType, AudioBuffer> = new Map();

  constructor() {}

  public async unlock(): Promise<boolean> {
    if (this.ctx && this.ctx.state === 'running') return true;

    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)({
        latencyHint: 'interactive',
      });
      
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      this.generateBuffers();
      return true;
    } catch (e) {
      console.error("Audio unlock failed:", e);
      return false;
    }
  }

  private generateBuffers() {
    if (!this.ctx) return;

    // Click Sound
    const clickDuration = 0.025;
    const clickRate = this.ctx.sampleRate;
    const clickBuffer = this.ctx.createBuffer(1, Math.floor(clickRate * clickDuration), clickRate);
    const clickData = clickBuffer.getChannelData(0);
    for (let i = 0; i < clickData.length; i++) {
      const t = i / clickData.length;
      clickData[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 8);
    }
    this.buffers.set('click', clickBuffer);

    // Whistle Sound
    const whistleDuration = 0.12;
    const whistleRate = this.ctx.sampleRate;
    const whistleBuffer = this.ctx.createBuffer(1, Math.floor(whistleRate * whistleDuration), whistleRate);
    const whistleData = whistleBuffer.getChannelData(0);
    const freq = 3400;
    for (let i = 0; i < whistleData.length; i++) {
      const t = i / whistleRate;
      const env = t < 0.01 ? t / 0.01 : Math.exp(-15 * (t - 0.01));
      whistleData[i] = Math.sin(2 * Math.PI * freq * t) * env;
    }
    this.buffers.set('whistle', whistleBuffer);

    // Double Click
    const dcDuration = 0.15;
    const dcRate = this.ctx.sampleRate;
    const dcBuffer = this.ctx.createBuffer(1, Math.floor(dcRate * dcDuration), dcRate);
    const dcData = dcBuffer.getChannelData(0);
    const offset = Math.floor(dcRate * 0.06);
    for (let i = 0; i < dcData.length; i++) {
      // First click
      if (i < clickData.length) {
        const t = i / clickData.length;
        dcData[i] += (Math.random() * 2 - 1) * Math.pow(1 - t, 8);
      }
      // Second click
      if (i >= offset && i < offset + clickData.length) {
        const t = (i - offset) / clickData.length;
        dcData[i] += (Math.random() * 2 - 1) * Math.pow(1 - t, 8);
      }
    }
    this.buffers.set('double-click', dcBuffer);
  }

  public play(type: SoundType) {
    if (!this.ctx) return;
    const buffer = this.buffers.get(type);
    if (!buffer) return;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.ctx.destination);
    source.start(this.ctx.currentTime);
  }

  public triggerHaptic() {
    if ('vibrate' in navigator) {
      navigator.vibrate(12);
    }
  }
}

export const audioService = new AudioService();
