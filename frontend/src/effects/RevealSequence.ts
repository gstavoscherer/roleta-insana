import type { ParticleSystem } from '../canvas/ParticleSystem'
import { soundManager } from '../sounds/SoundManager'

export class RevealSequence {
  private particles: ParticleSystem
  private active = false
  winner = ''
  showName = false
  glitchText = ''
  private celebrationTimer: ReturnType<typeof setInterval> | null = null
  private startTime = 0

  constructor(particles: ParticleSystem) {
    this.particles = particles
  }

  start(winner: string, cx: number, cy: number, canvasHeight: number) {
    this.winner = winner
    this.active = true
    this.showName = false
    this.glitchText = ''
    this.startTime = performance.now()

    // Phase 1 (0ms): Double boom + shockwave
    soundManager.boom()
    this.particles.emitShockwave(cx, cy)

    // Phase 2 (200ms): Name appears FAST with glitch + jackpot + explosion
    setTimeout(() => {
      this.showName = true
      soundManager.jackpot()
      this.animateGlitchText(winner)
      this.particles.emitExplosion(cx, cy, 100)
    }, 200)

    // Phase 3 (500ms): Massive confetti + coins
    setTimeout(() => {
      soundManager.coins()
      this.particles.emitRadial(cx, cy, 200)
      this.particles.emitCoins(cx, cy * 0.3, 80, canvasHeight)
      this.particles.emitStars(cx, cy, 30)
    }, 500)

    // Phase 4 (800ms): Multi-point fireworks
    setTimeout(() => {
      this.particles.emitRadial(cx * 0.2, cy * 0.3, 70)
      this.particles.emitRadial(cx * 1.8, cy * 0.3, 70)
      this.particles.emitRadial(cx * 0.5, cy * 0.7, 50)
      this.particles.emitRadial(cx * 1.5, cy * 0.7, 50)
      this.particles.emitGoldenBurst(cx, cy * 0.15, 40)
    }, 800)

    // Phase 5 (1200ms): More coins + stars
    setTimeout(() => {
      soundManager.coins()
      this.particles.emitCoins(cx * 0.3, cy * 0.2, 40, canvasHeight)
      this.particles.emitCoins(cx * 1.7, cy * 0.2, 40, canvasHeight)
      this.particles.emitStars(cx, cy * 0.5, 20)
    }, 1200)

    // Continuous celebration: faster bursts
    let burstCount = 0
    this.celebrationTimer = setInterval(() => {
      burstCount++
      const rx = cx * (0.2 + Math.random() * 1.6)
      const ry = cy * (0.1 + Math.random() * 0.6)
      this.particles.emitRadial(rx, ry, 35 + Math.random() * 45)
      if (burstCount % 2 === 0) {
        this.particles.emitCoins(rx, ry, 20, canvasHeight)
        this.particles.emitStars(rx, ry, 8)
      }
      if (burstCount >= 10) {
        clearInterval(this.celebrationTimer!)
        this.celebrationTimer = null
      }
    }, 250)

    // End after 3.5 seconds (was 6)
    setTimeout(() => {
      this.active = false
      if (this.celebrationTimer) {
        clearInterval(this.celebrationTimer)
        this.celebrationTimer = null
      }
    }, 3500)
  }

  private animateGlitchText(target: string) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*<>?'
    let resolved = 0
    const interval = setInterval(() => {
      if (resolved >= target.length) {
        this.glitchText = target
        clearInterval(interval)
        return
      }
      let text = target.substring(0, resolved)
      for (let i = resolved; i < target.length; i++) {
        text += chars[Math.floor(Math.random() * chars.length)]
      }
      this.glitchText = text
      resolved++
    }, 30) // faster: 30ms instead of 50ms
  }

  isActive(): boolean { return this.active }

  drawWinnerName(ctx: CanvasRenderingContext2D) {
    if (!this.showName || !this.glitchText) return
    const dpr = window.devicePixelRatio || 1
    const w = ctx.canvas.width / dpr
    const h = ctx.canvas.height / dpr
    const elapsed = performance.now() - this.startTime

    const fontSize = Math.min(72, w / 7)

    // Pulsing scale effect
    const pulse = 1 + Math.sin(elapsed * 0.008) * 0.04
    const y = h * 0.10

    ctx.save()
    ctx.translate(w / 2, y)
    ctx.scale(pulse, pulse)

    // Chromatic aberration effect (offset red and cyan copies)
    const aberration = Math.max(0, 3 - elapsed * 0.003)
    if (aberration > 0.5) {
      ctx.font = `bold ${fontSize}px Orbitron`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.globalAlpha = 0.3
      ctx.fillStyle = '#ff0000'
      ctx.fillText(this.glitchText, -aberration, 0)
      ctx.fillStyle = '#00ffff'
      ctx.fillText(this.glitchText, aberration, 0)
      ctx.globalAlpha = 1
    }

    // Main text with strong glow
    ctx.font = `bold ${fontSize}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // Red outer glow (triple draw for intensity)
    ctx.shadowColor = 'rgba(255, 0, 68, 1)'
    ctx.shadowBlur = 60
    ctx.fillStyle = '#ff0044'
    ctx.fillText(this.glitchText, 0, 0)
    ctx.fillText(this.glitchText, 0, 0)

    // White inner text
    ctx.shadowColor = 'rgba(255, 255, 255, 0.9)'
    ctx.shadowBlur = 25
    ctx.fillStyle = '#ffffff'
    ctx.fillText(this.glitchText, 0, 0)
    ctx.shadowBlur = 0

    ctx.restore()
  }
}
