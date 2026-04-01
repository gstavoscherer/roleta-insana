import type { SpinStart } from '../types/messages'
import type { ParticleSystem } from './ParticleSystem'
import type { ScreenEffects } from '../effects/ScreenEffects'
import { soundManager } from '../sounds/SoundManager'

export type SpinPhase =
  | 'idle' | 'ignition' | 'spinning' | 'deceleration' | 'edge'
  | 'reveal' | 'celebration' | 'done'

export class SpinAnimator {
  private spinData: SpinStart | null = null
  private startTime = 0
  private startRotation = 0
  private totalAngle = 0
  private nameCount = 2
  phase: SpinPhase = 'idle'
  rotation = 0
  private lastTickSegment = -1
  private particles: ParticleSystem
  private fx: ScreenEffects
  private phaseTriggered = new Set<string>()

  onComplete?: () => void

  constructor(particles: ParticleSystem, fx: ScreenEffects) {
    this.particles = particles
    this.fx = fx
  }

  start(spinData: SpinStart, currentRotation: number, nameCount: number) {
    this.spinData = spinData
    this.startTime = performance.now()
    this.startRotation = currentRotation
    this.nameCount = nameCount
    this.phase = 'ignition'
    this.lastTickSegment = -1
    this.phaseTriggered = new Set()

    // Compute target rotation from winner_idx
    const segAngle = (Math.PI * 2) / nameCount
    const segStart = spinData.winner_idx * segAngle
    const edgeRatio = 0.85 + Math.random() * 0.10
    const edgeOffset = Math.random() < 0.5
      ? segAngle * edgeRatio
      : segAngle * (1 - edgeRatio)
    const segPoint = segStart + edgeOffset

    let targetMod = (3 * Math.PI / 2) - segPoint
    targetMod = ((targetMod % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)

    const currentMod = ((currentRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
    let delta = targetMod - currentMod
    if (delta < 0) delta += Math.PI * 2

    const extraSpins = 8 + Math.floor(Math.random() * 5)
    this.totalAngle = delta + extraSpins * Math.PI * 2

    // Ignition: single boom
    soundManager.init()
    soundManager.boom()
  }

  update(now: number, cx: number, cy: number, radius: number): number {
    if (!this.spinData) return this.rotation

    const elapsed = now - this.startTime
    const duration = this.spinData.duration_ms
    const progress = Math.min(elapsed / duration, 1)

    // === PHASE TRANSITIONS (effects only fire ONCE per transition) ===

    if (progress < 0.03) {
      this.setPhase('ignition')
    } else if (progress < 0.6) {
      this.setPhase('spinning')
      // Sparks from pointer — limited, not every frame
      if (!this.phaseTriggered.has('sparks') || elapsed % 100 < 17) {
        this.particles.emitSparks(cx, cy - radius - 5, 1)
      }
    } else if (progress < 0.92) {
      this.setPhase('deceleration')
    } else if (progress < 1) {
      this.setPhase('edge')
    } else if (elapsed < duration + 500) {
      // Post-spin reveal phases
      this.setPhase('reveal')
    } else if (elapsed < duration + 4000) {
      this.setPhase('celebration')
    } else {
      this.setPhase('done')
      this.onComplete?.()
      this.spinData = null
      return this.rotation
    }

    // === EASING: smooth cubic ease-out ===
    // Quick ramp up, then long smooth deceleration
    let eased: number
    if (progress < 0.1) {
      // Fast start (quadratic ease-in)
      const t = progress / 0.1
      eased = 0.1 * (t * t)
    } else {
      // Smooth ease-out for remaining 90%
      const t = (progress - 0.1) / 0.9
      eased = 0.1 + 0.9 * (1 - Math.pow(1 - t, 3))
    }

    this.rotation = this.startRotation + this.totalAngle * eased

    // === TICK SOUNDS on every segment boundary — follows wheel speed naturally ===
    if (this.phase === 'spinning' || this.phase === 'deceleration' || this.phase === 'edge') {
      const segAngle = (Math.PI * 2) / this.nameCount
      const normalizedRot = ((this.rotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
      const currentSeg = Math.floor(normalizedRot / segAngle)
      if (currentSeg !== this.lastTickSegment) {
        this.lastTickSegment = currentSeg
        soundManager.tick()
      }
    }

    return this.rotation
  }

  private setPhase(phase: SpinPhase) {
    if (this.phase === phase) return
    this.phase = phase

    switch (phase) {
      case 'spinning':
        // No continuous effects — just sparks from pointer (handled in update)
        break

      case 'deceleration':
        // Start heartbeat at fixed intervals
        if (!this.phaseTriggered.has('heartbeat')) {
          this.phaseTriggered.add('heartbeat')
          const beatInterval = setInterval(() => {
            if (this.phase === 'deceleration' || this.phase === 'edge') {
              soundManager.heartbeat(0.8)
            } else {
              clearInterval(beatInterval)
            }
          }, 800)
        }
        break

      case 'edge':
        // Tension — vignette
        this.fx.vignette()
        break

      case 'reveal':
        if (!this.phaseTriggered.has('reveal')) {
          this.phaseTriggered.add('reveal')
          soundManager.boom()
          soundManager.jackpot()
        }
        break

      case 'celebration':
        if (!this.phaseTriggered.has('celebration')) {
          this.phaseTriggered.add('celebration')
          soundManager.coins()
          // Confetti burst
          const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
          if (canvas) {
            const rect = canvas.getBoundingClientRect()
            this.particles.emitRadial(rect.width / 2, rect.height / 2, 100)
            this.particles.emitCoins(rect.width / 2, rect.height * 0.3, 30, rect.height)
          }
        }
        break
    }
  }

  isActive(): boolean {
    return this.spinData !== null
  }
}
