import type { SpinStart } from '../types/messages'
import type { ParticleSystem } from './ParticleSystem'
import type { ScreenEffects } from '../effects/ScreenEffects'
import { soundManager } from '../sounds/SoundManager'

export type SpinPhase =
  | 'idle' | 'ignition' | 'chaos' | 'fake_stop' | 'second_chaos'
  | 'wheel_break' | 'deceleration' | 'edge'
  | 'reveal_fragment' | 'reveal_impact' | 'reveal_name' | 'celebration' | 'done'

export class SpinAnimator {
  private spinData: SpinStart | null = null
  private startTime = 0
  private startRotation = 0
  phase: SpinPhase = 'idle'
  rotation = 0
  private lastTickAngle = 0
  private particles: ParticleSystem
  private fx: ScreenEffects
  private fakeStopIndex = 0
  private wheelBreakDone = false
  private phaseTriggered: Set<string> = new Set()

  onPhaseChange?: (phase: SpinPhase) => void
  onComplete?: () => void

  constructor(particles: ParticleSystem, fx: ScreenEffects) {
    this.particles = particles
    this.fx = fx
  }

  start(spinData: SpinStart, currentRotation: number) {
    this.spinData = spinData
    this.startTime = performance.now()
    this.startRotation = currentRotation
    this.phase = 'ignition'
    this.fakeStopIndex = 0
    this.wheelBreakDone = false
    this.lastTickAngle = currentRotation
    this.phaseTriggered = new Set()

    soundManager.init()
    this.fx.blackout(150)
    soundManager.boom()
    setTimeout(() => this.fx.flash(), 150)
  }

  update(now: number, cx: number, cy: number, radius: number): number {
    if (!this.spinData) return this.rotation

    const elapsed = now - this.startTime
    const duration = this.spinData.duration_ms
    const totalAngle = (this.spinData.final_angle * Math.PI) / 180
    const effects = this.spinData.effects
    const progress = Math.min(elapsed / duration, 1)

    // Phase transitions
    if (elapsed < 300) {
      this.setPhase('ignition')
    } else if (elapsed < duration * 0.4) {
      this.setPhase('chaos')
      if (Math.random() < 0.3) {
        const angle = Math.random() * Math.PI * 2
        this.particles.emitFire(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius, 2)
      }
      this.particles.emitSparks(cx, cy - radius - 5, 2)
      if (elapsed > duration * 0.15 && elapsed < duration * 0.25 && Math.random() < 0.1) {
        this.particles.emit({
          x: Math.random() * cx * 2, y: -10, count: 1, type: 'matrix',
          speed: 3, life: 2, size: 5, gravity: 0.05, colors: ['#00ff00'],
        })
      }
    } else if (elapsed < duration * 0.55 && effects.fake_stops.length > this.fakeStopIndex) {
      this.setPhase('fake_stop')
    } else if (elapsed < duration * 0.65) {
      this.setPhase('second_chaos')
      if (Math.random() < 0.2) this.particles.emitSparks(cx, cy - radius - 5, 3)
    } else if (effects.wheel_break && !this.wheelBreakDone && elapsed < duration * 0.75) {
      this.setPhase('wheel_break')
      if (!this.wheelBreakDone) {
        this.wheelBreakDone = true
        this.fx.tvOff()
        soundManager.staticNoise()
        setTimeout(() => this.fx.tvOn(), 1500)
      }
    } else if (elapsed < duration * 0.9) {
      this.setPhase('deceleration')
      if (Math.random() < 0.02) {
        const decelProgress = (elapsed - duration * 0.65) / (duration * 0.25)
        soundManager.heartbeat(1 - decelProgress * 0.5)
      }
      this.fx.vignette()
    } else if (elapsed < duration) {
      this.setPhase('edge')
    } else if (elapsed < duration + 500) {
      this.setPhase('reveal_fragment')
    } else if (elapsed < duration + 900) {
      this.setPhase('reveal_impact')
      if (!this.phaseTriggered.has('impact')) {
        this.phaseTriggered.add('impact')
        this.fx.blackout(300)
        setTimeout(() => {
          this.fx.flash()
          this.fx.strobe()
          this.fx.shakeViolent()
          this.fx.bassDrop()
          soundManager.boom()
        }, 300)
      }
    } else if (elapsed < duration + 2000) {
      this.setPhase('reveal_name')
      if (!this.phaseTriggered.has('name')) {
        this.phaseTriggered.add('name')
        this.fx.chromatic()
        this.fx.glitch()
        soundManager.glassBreak()
        soundManager.jackpot()
        this.particles.emitRadial(cx, cy, 200)
      }
    } else if (elapsed < duration + 5000) {
      this.setPhase('celebration')
      if (!this.phaseTriggered.has('celebration')) {
        this.phaseTriggered.add('celebration')
        soundManager.coins()
        this.particles.emitCoins(cx, cy * 0.3, 50, cy * 2)
      }
      if (Math.random() < 0.1) this.particles.emitRadial(cx, cy, 10)
    } else {
      this.setPhase('done')
      this.onComplete?.()
      this.spinData = null
      return this.rotation
    }

    // Rotation easing
    let eased: number
    if (progress < 0.05) {
      eased = progress * 20 * progress
    } else if (progress < 0.65) {
      eased = 0.05 + (progress - 0.05) * 1.2
    } else {
      const decelProgress = (progress - 0.65) / 0.35
      eased = 0.77 + 0.23 * (1 - Math.pow(1 - decelProgress, 4))
    }

    this.rotation = this.startRotation + totalAngle * Math.min(eased, 1)

    // Tick sounds during deceleration
    const nameCount = Math.max(2, effects.fake_stops.length + 2)
    const segAngle = (Math.PI * 2) / nameCount
    if (Math.abs(this.rotation - this.lastTickAngle) > segAngle) {
      this.lastTickAngle = this.rotation
      if (this.phase === 'deceleration' || this.phase === 'edge') {
        soundManager.tick()
        this.fx.shake()
      }
    }

    return this.rotation
  }

  private setPhase(phase: SpinPhase) {
    if (this.phase !== phase) {
      this.phase = phase
      this.onPhaseChange?.(phase)
      if (phase === 'chaos') {
        this.fx.chromatic()
      } else if (phase === 'fake_stop') {
        setTimeout(() => {
          soundManager.buzzer()
          this.fx.glitch()
          if (this.spinData?.effects.fake_stops[this.fakeStopIndex]?.reverse) {
            soundManager.rewind()
            this.fx.vhs()
          }
          this.fakeStopIndex++
        }, 300)
      } else if (phase === 'second_chaos') {
        this.fx.spinContainer()
        this.fx.redPulse()
      }
    }
  }

  isActive(): boolean {
    return this.spinData !== null
  }
}
