import type { ScreenEffects } from './ScreenEffects'
import type { ParticleSystem } from '../canvas/ParticleSystem'
import { soundManager } from '../sounds/SoundManager'

export class RevealSequence {
  private fx: ScreenEffects
  private particles: ParticleSystem
  private active = false
  winner = ''
  showName = false
  glitchText = ''

  constructor(fx: ScreenEffects, particles: ParticleSystem) {
    this.fx = fx
    this.particles = particles
  }

  start(winner: string, cx: number, cy: number, canvasHeight: number) {
    this.winner = winner
    this.active = true
    this.showName = false
    this.glitchText = ''

    this.fx.blackout(300)
    soundManager.heartbeat(1)

    setTimeout(() => {
      this.fx.flash()
      setTimeout(() => this.fx.strobe(), 100)
      this.fx.shakeViolent()
      this.fx.bassDrop()
      soundManager.boom()
    }, 300)

    setTimeout(() => {
      soundManager.glassBreak()
      this.fx.chromatic()
      this.particles.emitRadial(cx, cy, 150)
    }, 700)

    setTimeout(() => {
      this.showName = true
      soundManager.jackpot()
      this.animateGlitchText(winner)
    }, 1200)

    setTimeout(() => {
      soundManager.coins()
      this.particles.emitCoins(cx, cy * 0.3, 80, canvasHeight)
      this.particles.emitRadial(cx, cy, 100)
    }, 2000)

    setTimeout(() => this.particles.emitRadial(cx * 0.3, cy * 0.3, 50), 2500)
    setTimeout(() => this.particles.emitRadial(cx * 1.7, cy * 0.4, 50), 3000)
    setTimeout(() => this.particles.emitRadial(cx, cy * 0.2, 80), 3500)
    setTimeout(() => { this.active = false }, 5000)
  }

  private animateGlitchText(target: string) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*'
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

  isActive(): boolean {
    return this.active
  }

  drawWinnerName(ctx: CanvasRenderingContext2D) {
    if (!this.showName || !this.glitchText) return
    const w = ctx.canvas.width / (window.devicePixelRatio || 1)
    const h = ctx.canvas.height / (window.devicePixelRatio || 1)

    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'
    ctx.fillRect(0, 0, w, h)

    const fontSize = Math.min(72, w / 6)
    ctx.font = `bold ${fontSize}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = 'rgba(255, 68, 0, 0.9)'
    ctx.shadowBlur = 40
    ctx.fillStyle = '#ff0044'
    ctx.fillText(this.glitchText, w / 2, h / 2)
    ctx.shadowColor = 'rgba(255, 200, 0, 0.8)'
    ctx.shadowBlur = 20
    ctx.fillStyle = '#ffffff'
    ctx.fillText(this.glitchText, w / 2, h / 2)
    ctx.shadowBlur = 0

    if (this.active && Math.random() < 0.3) {
      const textWidth = ctx.measureText(this.glitchText).width
      this.particles.emit({
        x: w / 2 - textWidth / 2 + Math.random() * textWidth,
        y: h / 2 - fontSize / 2,
        count: 1,
        type: 'smoke',
        speed: 0.5,
        life: 1.5,
        size: 5,
        gravity: -0.03,
        colors: ['rgba(100,100,100,0.5)'],
      })
    }
  }
}
