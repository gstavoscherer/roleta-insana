import type { ParticleSystem } from '../canvas/ParticleSystem'
import { soundManager } from '../sounds/SoundManager'

export class RevealSequence {
  private particles: ParticleSystem
  private active = false
  winner = ''
  showName = false
  glitchText = ''
  private celebrationTimer: ReturnType<typeof setInterval> | null = null

  constructor(particles: ParticleSystem) {
    this.particles = particles
  }

  start(winner: string, cx: number, cy: number, canvasHeight: number) {
    this.winner = winner
    this.active = true
    this.showName = false
    this.glitchText = ''

    // Phase 1 (0ms): Boom
    soundManager.boom()

    // Phase 2 (400ms): Name with glitch text + jackpot
    setTimeout(() => {
      this.showName = true
      soundManager.jackpot()
      this.animateGlitchText(winner)
    }, 400)

    // Phase 3 (800ms): BIG confetti explosion from center
    setTimeout(() => {
      soundManager.coins()
      this.particles.emitRadial(cx, cy, 150)
      this.particles.emitCoins(cx, cy * 0.3, 60, canvasHeight)
    }, 800)

    // Phase 4 (1400ms): Fireworks left + right
    setTimeout(() => {
      this.particles.emitRadial(cx * 0.25, cy * 0.4, 60)
      this.particles.emitRadial(cx * 1.75, cy * 0.4, 60)
    }, 1400)

    // Phase 5 (2000ms): More fireworks + coins
    setTimeout(() => {
      this.particles.emitRadial(cx, cy * 0.2, 80)
      this.particles.emitCoins(cx * 0.5, cy * 0.2, 30, canvasHeight)
      this.particles.emitCoins(cx * 1.5, cy * 0.2, 30, canvasHeight)
      soundManager.coins()
    }, 2000)

    // Continuous celebration: keep firing bursts every 400ms
    let burstCount = 0
    this.celebrationTimer = setInterval(() => {
      burstCount++
      const rx = cx * (0.2 + Math.random() * 1.6)
      const ry = cy * (0.1 + Math.random() * 0.6)
      this.particles.emitRadial(rx, ry, 30 + Math.random() * 40)
      if (burstCount % 3 === 0) {
        this.particles.emitCoins(rx, ry, 15, canvasHeight)
      }
      if (burstCount >= 12) {
        clearInterval(this.celebrationTimer!)
        this.celebrationTimer = null
      }
    }, 350)

    // End after 6 seconds
    setTimeout(() => {
      this.active = false
      if (this.celebrationTimer) {
        clearInterval(this.celebrationTimer)
        this.celebrationTimer = null
      }
    }, 6000)
  }

  private animateGlitchText(target: string) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*'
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
    }, 50)
  }

  isActive(): boolean { return this.active }

  drawWinnerName(ctx: CanvasRenderingContext2D) {
    if (!this.showName || !this.glitchText) return
    const dpr = window.devicePixelRatio || 1
    const w = ctx.canvas.width / dpr
    const h = ctx.canvas.height / dpr

    // Winner name big and centered above the wheel
    const fontSize = Math.min(64, w / 8)
    ctx.font = `bold ${fontSize}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const y = h * 0.12

    // Red outer glow (draw multiple times for stronger glow)
    ctx.shadowColor = 'rgba(255, 0, 68, 1)'
    ctx.shadowBlur = 50
    ctx.fillStyle = '#ff0044'
    ctx.fillText(this.glitchText, w / 2, y)
    ctx.fillText(this.glitchText, w / 2, y) // double for stronger glow

    // White inner text
    ctx.shadowColor = 'rgba(255, 255, 255, 0.8)'
    ctx.shadowBlur = 20
    ctx.fillStyle = '#ffffff'
    ctx.fillText(this.glitchText, w / 2, y)
    ctx.shadowBlur = 0
  }
}
