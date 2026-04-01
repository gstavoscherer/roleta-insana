export class SoundManager {
  private ctx: AudioContext | null = null
  private muted = false

  init() { this.ctx = new AudioContext() }

  private getCtx(): AudioContext {
    if (!this.ctx) this.ctx = new AudioContext()
    if (this.ctx.state === 'suspended') this.ctx.resume()
    return this.ctx
  }

  tick() {
    if (this.muted) return
    const ctx = this.getCtx()
    const osc = ctx.createOscillator(); const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.value = 1000; osc.type = 'sine'
    gain.gain.setValueAtTime(0.12, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03)
    osc.start(); osc.stop(ctx.currentTime + 0.04)
  }

  boom() {
    if (this.muted) return
    const ctx = this.getCtx()
    const osc = ctx.createOscillator(); const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(80, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 0.5)
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.8, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
    osc.start(); osc.stop(ctx.currentTime + 0.5)
  }

  buzzer() {
    if (this.muted) return
    const ctx = this.getCtx()
    const osc = ctx.createOscillator(); const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.value = 150; osc.type = 'sawtooth'
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)
    osc.start(); osc.stop(ctx.currentTime + 0.3)
  }

  heartbeat(rate: number) {
    if (this.muted) return
    const ctx = this.getCtx()
    for (const offset of [0, 0.15]) {
      const osc = ctx.createOscillator(); const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.frequency.value = 60; osc.type = 'sine'
      gain.gain.setValueAtTime(0, ctx.currentTime + offset)
      gain.gain.linearRampToValueAtTime(0.4 * rate, ctx.currentTime + offset + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.15)
      osc.start(ctx.currentTime + offset); osc.stop(ctx.currentTime + offset + 0.15)
    }
  }

  jackpot() {
    if (this.muted) return
    const ctx = this.getCtx()
    const notes = [523, 659, 784, 1047]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator(); const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.frequency.value = freq; osc.type = 'square'
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.1)
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + i * 0.1 + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.3)
      osc.start(ctx.currentTime + i * 0.1); osc.stop(ctx.currentTime + i * 0.1 + 0.3)
    })
  }

  coins() {
    if (this.muted) return
    const ctx = this.getCtx()
    for (let i = 0; i < 8; i++) {
      const osc = ctx.createOscillator(); const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.frequency.value = 2000 + Math.random() * 3000; osc.type = 'sine'
      const t = ctx.currentTime + i * 0.08 + Math.random() * 0.05
      gain.gain.setValueAtTime(0.1, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1)
      osc.start(t); osc.stop(t + 0.1)
    }
  }

  glassBreak() {
    if (this.muted) return
    const ctx = this.getCtx()
    const bufferSize = ctx.sampleRate * 0.3
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.1))
    const source = ctx.createBufferSource(); source.buffer = buffer
    const gain = ctx.createGain(); const filter = ctx.createBiquadFilter()
    filter.type = 'highpass'; filter.frequency.value = 3000
    source.connect(filter); filter.connect(gain); gain.connect(ctx.destination)
    gain.gain.setValueAtTime(0.4, ctx.currentTime); source.start()
  }

  rewind() {
    if (this.muted) return
    const ctx = this.getCtx()
    const osc = ctx.createOscillator(); const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(400, ctx.currentTime)
    osc.frequency.linearRampToValueAtTime(2000, ctx.currentTime + 0.3)
    osc.type = 'sawtooth'
    gain.gain.setValueAtTime(0.2, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)
    osc.start(); osc.stop(ctx.currentTime + 0.3)
  }

  staticNoise() {
    if (this.muted) return
    const ctx = this.getCtx()
    const bufferSize = ctx.sampleRate * 1.5
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.3
    const source = ctx.createBufferSource(); source.buffer = buffer
    const gain = ctx.createGain(); source.connect(gain); gain.connect(ctx.destination)
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5)
    source.start()
  }

  thunder() {
    if (this.muted) return
    const ctx = this.getCtx()
    // Deep bass rumble
    const osc = ctx.createOscillator(); const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(50, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(15, ctx.currentTime + 0.8)
    osc.type = 'sawtooth'
    gain.gain.setValueAtTime(0.6, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8)
    osc.start(); osc.stop(ctx.currentTime + 0.8)
    // Crackle noise
    const bufferSize = ctx.sampleRate * 0.2
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.05))
    const source = ctx.createBufferSource(); source.buffer = buffer
    const g2 = ctx.createGain(); source.connect(g2); g2.connect(ctx.destination)
    g2.gain.setValueAtTime(0.3, ctx.currentTime); source.start()
  }

  whoosh() {
    if (this.muted) return
    const ctx = this.getCtx()
    const osc = ctx.createOscillator(); const gain = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'; filter.frequency.value = 800; filter.Q.value = 0.5
    osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination)
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(200, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(2000, ctx.currentTime + 0.15)
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3)
    gain.gain.setValueAtTime(0.15, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)
    osc.start(); osc.stop(ctx.currentTime + 0.3)
  }

  alarm() {
    if (this.muted) return
    const ctx = this.getCtx()
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator(); const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.frequency.setValueAtTime(800, ctx.currentTime + i * 0.2)
      osc.frequency.linearRampToValueAtTime(1200, ctx.currentTime + i * 0.2 + 0.1)
      osc.type = 'square'
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.2)
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + i * 0.2 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.2 + 0.15)
      osc.start(ctx.currentTime + i * 0.2); osc.stop(ctx.currentTime + i * 0.2 + 0.15)
    }
  }

  toggleMute() { this.muted = !this.muted; return this.muted }
}

export const soundManager = new SoundManager()
