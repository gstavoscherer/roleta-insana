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
  private intervals: ReturnType<typeof setInterval>[] = []

  // exposed for WheelRenderer
  activeEffects: {
    golden: boolean
    speedDemon: boolean
    chaos: boolean
    spotlight: boolean
    spotlightProgress: number
    drunk: boolean
    neonRave: boolean
    rainbow: boolean
    frozen: boolean
    xRay: boolean
    disco: boolean
    sniper: boolean
    sniperAngle: number
    infrared: boolean
    hologram: boolean
    acid: boolean
    crt: boolean
  } = {
    golden: false, speedDemon: false, chaos: false,
    spotlight: false, spotlightProgress: 0,
    drunk: false, neonRave: false, rainbow: false,
    frozen: false, xRay: false, disco: false,
    sniper: false, sniperAngle: 0,
    infrared: false, hologram: false, acid: false, crt: false,
  }

  onComplete?: () => void

  constructor(particles: ParticleSystem, fx: ScreenEffects) {
    this.particles = particles
    this.fx = fx
  }

  private resetActiveEffects() {
    this.activeEffects = {
      golden: false, speedDemon: false, chaos: false,
      spotlight: false, spotlightProgress: 0,
      drunk: false, neonRave: false, rainbow: false,
      frozen: false, xRay: false, disco: false,
      sniper: false, sniperAngle: 0,
      infrared: false, hologram: false, acid: false, crt: false,
    }
  }

  start(spinData: SpinStart, currentRotation: number, nameCount: number) {
    this.spinData = spinData
    this.startTime = performance.now()
    this.startRotation = currentRotation
    this.nameCount = nameCount
    this.phase = 'ignition'
    this.lastTickSegment = -1
    this.phaseTriggered = new Set()
    this.intervals.forEach(i => clearInterval(i))
    this.intervals = []

    // Set active effects for renderer
    const fx = spinData.effects
    this.resetActiveEffects()
    this.activeEffects.golden = fx.golden_spin
    this.activeEffects.speedDemon = fx.speed_demon
    this.activeEffects.chaos = fx.chaos
    this.activeEffects.spotlight = fx.spotlight
    this.activeEffects.neonRave = fx.neon_rave
    this.activeEffects.rainbow = fx.rainbow
    this.activeEffects.xRay = fx.x_ray
    this.activeEffects.disco = fx.disco
    this.activeEffects.infrared = fx.infrared
    this.activeEffects.hologram = fx.hologram
    this.activeEffects.acid = fx.acid
    this.activeEffects.crt = fx.crt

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

    // Ignition
    soundManager.init()
    soundManager.boom()

    // Speed demon: whoosh + speed lines
    if (fx.speed_demon || fx.chaos) {
      soundManager.whoosh()
      this.fx.speedLines(spinData.duration_ms * 0.6)
    }

    // Chaos: alarm
    if (fx.chaos) {
      soundManager.alarm()
      this.fx.chromatic()
    }

    // Golden: big golden burst at start
    if (fx.golden_spin) {
      const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
      if (canvas) {
        const rect = canvas.getBoundingClientRect()
        this.particles.emitGoldenBurst(rect.width / 2, rect.height / 2, 60)
      }
    }

    // Countdown: set flag for WheelCanvas overlay
    if (fx.countdown && !this.phaseTriggered.has('countdown')) {
      this.phaseTriggered.add('countdown')
      // countdown is handled by WheelCanvas overlay via phase check + effects flag
    }

    // Fireball: emit fire particles around wheel at ignition
    if (fx.fireball) {
      const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
      if (canvas) {
        const rect = canvas.getBoundingClientRect()
        const cx = rect.width / 2
        const cy = rect.height / 2
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2
          const px = cx + Math.cos(angle) * (Math.min(rect.width, rect.height) * 0.3)
          const py = cy + Math.sin(angle) * (Math.min(rect.width, rect.height) * 0.3)
          this.particles.emitFire(px, py, 5)
        }
      }
    }
  }

  update(now: number, cx: number, cy: number, radius: number): number {
    if (!this.spinData) return this.rotation

    const elapsed = now - this.startTime
    const duration = this.spinData.duration_ms
    const progress = Math.min(elapsed / duration, 1)
    const effects = this.spinData.effects

    // === PHASE TRANSITIONS ===

    if (progress < 0.03) {
      this.setPhase('ignition')
    } else if (progress < 0.6) {
      this.setPhase('spinning')

      // Sparks from pointer
      if (elapsed % 100 < 17) {
        this.particles.emitSparks(cx, cy - radius - 5, 1)
      }

      // Speed demon: fire trail from pointer every frame
      if ((effects.speed_demon || effects.chaos) && elapsed % 50 < 17) {
        this.particles.emitFireTrail(cx, cy - radius - 5, 3)
        this.particles.emitFire(cx + (Math.random() - 0.5) * radius, cy + radius, 2)
      }

      // Matrix rain during spinning
      if (effects.matrix_rain && elapsed % 200 < 17) {
        this.particles.emitMatrix(cx, cy, 5)
      }

      // Blackout at ~40% progress
      if (effects.blackout && progress > 0.38 && progress < 0.42 && !this.phaseTriggered.has('blackout')) {
        this.phaseTriggered.add('blackout')
        this.fx.blackout()
      }

      // Golden: emit golden stars periodically
      if (effects.golden_spin && elapsed % 300 < 17) {
        this.particles.emitStars(cx + (Math.random() - 0.5) * radius * 2, cy + (Math.random() - 0.5) * radius * 2, 3)
      }

      // --- WAVE 2: SPINNING PHASE ---

      // Drunk: set flag for renderer wobble
      if (effects.drunk) {
        this.activeEffects.drunk = true
      }

      // Tornado: spiral particles around wheel center every 150ms
      if (effects.tornado && elapsed % 150 < 17) {
        const spiralAngle = (elapsed / 150) * 0.5
        for (let i = 0; i < 4; i++) {
          const a = spiralAngle + (i / 4) * Math.PI * 2
          const dist = radius * (0.3 + Math.random() * 0.7)
          const px = cx + Math.cos(a) * dist
          const py = cy + Math.sin(a) * dist
          this.particles.emitSparks(px, py, 1)
        }
      }

      // Fireball: fire particles from wheel rim every 80ms
      if (effects.fireball && elapsed % 80 < 17) {
        const rimAngle = Math.random() * Math.PI * 2
        const px = cx + Math.cos(rimAngle) * radius
        const py = cy + Math.sin(rimAngle) * radius
        this.particles.emitFire(px, py, 2)
        this.particles.emitFireTrail(px, py, 1)
      }

      // Volcanic: fire/embers from bottom of canvas every 100ms
      if (effects.volcanic && elapsed % 100 < 17) {
        const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          const bx = Math.random() * rect.width
          this.particles.emitFire(bx, rect.height, 3)
          this.particles.emitEmbers(bx, rect.height, 2)
        }
      }

      // Confetti rain: radial sparks from sides every 200ms
      if (effects.confetti_rain && elapsed % 200 < 17) {
        const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          const side = Math.random() < 0.5 ? 0 : rect.width
          const sy = Math.random() * rect.height * 0.5
          this.particles.emitRadial(side, sy, 8)
        }
      }

      // Disco: trigger screen effect
      if (effects.disco && !this.phaseTriggered.has('disco_spin')) {
        this.phaseTriggered.add('disco_spin')
        this.fx.disco(duration * 0.6)
      }

      // Neon rave: neon strobe every 400ms
      if (effects.neon_rave && elapsed % 400 < 17) {
        this.fx.neonStrobe()
      }

      // Glitch world: trigger persistent glitch effect
      if (effects.glitch_world && !this.phaseTriggered.has('glitch_world')) {
        this.phaseTriggered.add('glitch_world')
        this.fx.glitchWorld(duration * 0.55)
      }

      // Phantom: flag only, renderer handles ghost rendering

      // --- WAVE 3: SPINNING PHASE ---

      // Snow: white particles falling from top
      if (effects.snow && elapsed % 150 < 17) {
        const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          this.particles.emitSnow(Math.random() * rect.width, -10, 3)
        }
      }

      // Rainstorm: fast blue particles from top
      if (effects.rainstorm && elapsed % 80 < 17) {
        const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          this.particles.emitRain(Math.random() * rect.width, -10, 4)
        }
      }

      // Starfield: hyperspace stars from center
      if (effects.starfield && elapsed % 120 < 17) {
        this.particles.emitStarfield(cx, cy, 5)
      }

      // Fireflies: floating green sparkles
      if (effects.fireflies && elapsed % 300 < 17) {
        const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          this.particles.emitFireflies(
            Math.random() * rect.width,
            Math.random() * rect.height, 2
          )
        }
      }

      // Sandstorm: sideways sand particles
      if (effects.sandstorm && elapsed % 100 < 17) {
        const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          this.particles.emitSand(0, Math.random() * rect.height, 5)
        }
      }

      // Underwater: bubble particles rising
      if (effects.underwater && elapsed % 200 < 17) {
        const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          this.particles.emitBubbles(Math.random() * rect.width, rect.height, 3)
        }
      }

      // Flames: fire along bottom edge
      if (effects.flames && elapsed % 100 < 17) {
        const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          this.particles.emitFlames(Math.random() * rect.width, rect.height, 3)
        }
      }

      // Portal: spiral particles around wheel
      if (effects.portal && elapsed % 150 < 17) {
        const angle = (elapsed / 100) * 0.8
        const dist = radius * 1.2
        const px = cx + Math.cos(angle) * dist
        const py = cy + Math.sin(angle) * dist
        this.particles.emitPortal(px, py, 4)
      }

      // Electric: random sparks on wheel rim
      if (effects.electric && elapsed % 120 < 17) {
        const eAngle = Math.random() * Math.PI * 2
        const px = cx + Math.cos(eAngle) * radius
        const py = cy + Math.sin(eAngle) * radius
        this.particles.emitElectric(px, py, 4)
      }

      // CRT: trigger CSS scanline
      if (effects.crt && !this.phaseTriggered.has('crt')) {
        this.phaseTriggered.add('crt')
        this.fx.crt(duration * 0.7)
      }

      // Acid: trigger CSS hue cycling
      if (effects.acid && !this.phaseTriggered.has('acid')) {
        this.phaseTriggered.add('acid')
        this.fx.acid(duration * 0.6)
      }

      // Aurora: trigger CSS gradient overlay
      if (effects.aurora && !this.phaseTriggered.has('aurora')) {
        this.phaseTriggered.add('aurora')
        this.fx.aurora(duration * 0.7)
      }

      // Celebration: confetti particles
      if (effects.celebration && elapsed % 200 < 17) {
        const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          this.particles.emitCelebration(Math.random() * rect.width, -10, 5)
        }
      }

      // Magnetic: particles converging to center
      if (effects.magnetic && elapsed % 250 < 17) {
        this.particles.emitMagnetic(cx, cy, 4)
      }

      // PulseRing: expanding rings from center
      if (effects.pulse_ring && elapsed % 500 < 17) {
        this.particles.emitPulseRing(cx, cy)
      }

    } else if (progress < 0.92) {
      this.setPhase('deceleration')

      // Lightning during deceleration
      if (effects.lightning && elapsed % 800 < 17 && !this.phaseTriggered.has(`lightning_${Math.floor(elapsed / 800)}`)) {
        this.phaseTriggered.add(`lightning_${Math.floor(elapsed / 800)}`)
        this.fx.lightning()
        soundManager.thunder()
        this.particles.emitLightning(cx + (Math.random() - 0.5) * radius * 2, cy * 0.3, 12)
        this.particles.emitLightning(cx + (Math.random() - 0.5) * radius, cy * 0.5, 8)
      }

      // Earthquake
      if (effects.earthquake && !this.phaseTriggered.has('earthquake')) {
        this.phaseTriggered.add('earthquake')
        this.fx.earthquake(duration * 0.3)
      }

      // Chaos: periodic effects
      if (effects.chaos && elapsed % 600 < 17) {
        this.fx.invertFlash()
        this.particles.emitExplosion(
          cx + (Math.random() - 0.5) * radius * 2,
          cy + (Math.random() - 0.5) * radius * 2,
          20
        )
      }

      // --- WAVE 2: DECELERATION PHASE ---

      // Heartbeat mode: trigger heartbeat throb
      if (effects.heartbeat_mode && !this.phaseTriggered.has('heartbeat_throb')) {
        this.phaseTriggered.add('heartbeat_throb')
        this.fx.heartbeatThrob(duration * 0.3)
      }

      // Frozen: set flag + emit ice particles
      if (effects.frozen) {
        this.activeEffects.frozen = true
        if (elapsed % 120 < 17) {
          const iceAngle = Math.random() * Math.PI * 2
          const dist = radius * (0.5 + Math.random() * 0.6)
          this.particles.emit({
            x: cx + Math.cos(iceAngle) * dist,
            y: cy + Math.sin(iceAngle) * dist,
            count: 2,
            type: 'spark',
            spread: Math.PI * 0.5,
            speed: 3,
            life: 1.2,
            size: 3,
            colors: ['#88ccff', '#aaddff', '#ffffff', '#66aaee', '#cceeff'],
            gravity: -0.01,
          })
        }
      }

      // Tsunami: big wave of blue particles from left side
      if (effects.tsunami && !this.phaseTriggered.has('tsunami')) {
        this.phaseTriggered.add('tsunami')
        const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          for (let i = 0; i < 30; i++) {
            const wy = rect.height * 0.2 + Math.random() * rect.height * 0.6
            this.particles.emit({
              x: 0,
              y: wy,
              count: 3,
              type: 'spark',
              spread: Math.PI * 0.4,
              speed: 12 + Math.random() * 8,
              life: 2,
              size: 5,
              colors: ['#0055ff', '#0088ff', '#00bbff', '#44ddff', '#ffffff'],
              gravity: 0.05,
            })
          }
        }
      }

      // Laser show: lightning particles in bright colors every 300ms
      if (effects.laser_show && elapsed % 300 < 17) {
        const laserColors = ['#ff00ff', '#00ff00', '#ff0000', '#00ffff', '#ffff00', '#ff8800']
        const laserAngle = Math.random() * Math.PI * 2
        const lx = cx + Math.cos(laserAngle) * radius * 0.5
        const ly = cy + Math.sin(laserAngle) * radius * 0.5
        this.particles.emit({
          x: lx,
          y: ly,
          count: 6,
          type: 'lightning',
          spread: Math.PI * 0.6,
          speed: 18,
          life: 0.4,
          size: 2,
          colors: laserColors,
          gravity: 0.05,
        })
      }

      // Slow mo: (easing handles this, no visual trigger needed here)

      // Drunk: clear flag during deceleration (wobble stops)
      if (effects.drunk) {
        this.activeEffects.drunk = false
      }

      // --- WAVE 3: DECELERATION PHASE ---

      // Vertigo: CSS spinning/zooming
      if (effects.vertigo && !this.phaseTriggered.has('vertigo')) {
        this.phaseTriggered.add('vertigo')
        this.fx.vertigo(duration * 0.3)
      }

      // Pixelate: CSS pixelation
      if (effects.pixelate && !this.phaseTriggered.has('pixelate')) {
        this.phaseTriggered.add('pixelate')
        this.fx.pixelate(duration * 0.25)
      }

      // Negative: CSS invert
      if (effects.negative && !this.phaseTriggered.has('negative')) {
        this.phaseTriggered.add('negative')
        this.fx.negative(1500)
      }

      // Demon mode: red tint + dark particles
      if (effects.demon_mode && !this.phaseTriggered.has('demon')) {
        this.phaseTriggered.add('demon')
        this.fx.demon(duration * 0.3)
      }

      // Glitch 3D: anaglyph effect
      if (effects.glitch_3d && !this.phaseTriggered.has('glitch3d')) {
        this.phaseTriggered.add('glitch3d')
        this.fx.glitch3D(duration * 0.3)
      }

      // Warp: perspective warp
      if (effects.warp && !this.phaseTriggered.has('warp')) {
        this.phaseTriggered.add('warp')
        this.fx.warp(duration * 0.25)
      }

      // Underwater: blue tint + bubbles
      if (effects.underwater && !this.phaseTriggered.has('underwater')) {
        this.phaseTriggered.add('underwater')
        this.fx.underwater(duration * 0.3)
      }

      // Portal: purple portal overlay
      if (effects.portal && !this.phaseTriggered.has('portal')) {
        this.phaseTriggered.add('portal')
        this.fx.portal(duration * 0.3)
      }

      // Hologram: scanline visual is handled by renderer

      // Eclipse: dark center overlay
      if (effects.eclipse && !this.phaseTriggered.has('eclipse')) {
        this.phaseTriggered.add('eclipse')
        this.fx.eclipse(duration * 0.25)
      }

      // TimeBomb: bomb emoji pulsing
      if (effects.time_bomb && !this.phaseTriggered.has('timebomb')) {
        this.phaseTriggered.add('timebomb')
        this.fx.timeBomb(duration * 0.3)
      }

      // Blindfold: black bars
      if (effects.blindfold && !this.phaseTriggered.has('blindfold')) {
        this.phaseTriggered.add('blindfold')
        this.fx.blindfold(duration * 0.2)
      }

    } else if (progress < 1) {
      this.setPhase('edge')

      // Spotlight narrows
      if (effects.spotlight) {
        this.activeEffects.spotlightProgress = (progress - 0.92) / 0.08
      }

      // --- WAVE 2: EDGE PHASE ---

      // Sniper: set flag and compute angle tracking winner segment
      if (effects.sniper) {
        this.activeEffects.sniper = true
        const segAngle = (Math.PI * 2) / this.nameCount
        const winnerCenter = this.spinData!.winner_idx * segAngle + segAngle / 2
        // sniperAngle = angle from center of wheel to winner segment (adjusted for current rotation)
        this.activeEffects.sniperAngle = winnerCenter + this.rotation
      }

    } else if (elapsed < duration + 300) {
      // FASTER reveal: 300ms instead of 500ms
      this.setPhase('reveal')
    } else if (elapsed < duration + 2500) {
      // FASTER celebration: 2500ms instead of 4000ms
      this.setPhase('celebration')
    } else {
      this.setPhase('done')
      this.resetActiveEffects()
      this.onComplete?.()
      this.spinData = null
      return this.rotation
    }

    // === EASING ===
    let eased: number
    const speedMult = (effects.speed_demon || effects.chaos) ? 1.3 : 1
    if (progress < 0.1) {
      const t = progress / 0.1
      eased = 0.1 * (t * t) * speedMult
    } else {
      const t = (progress - 0.1) / 0.9
      eased = 0.1 + 0.9 * (1 - Math.pow(1 - t, 3))
    }
    eased = Math.min(eased, 1)

    // Slow-mo: multiply easing by 0.7 in the last 20% of progress for dramatic slowdown
    if (effects.slow_mo && progress > 0.8) {
      const slowFactor = 0.7
      // Blend into slowdown: remap last 20% with reduced speed
      const slowProgress = (progress - 0.8) / 0.2  // 0..1 within last 20%
      // Reduce the easing delta in this region
      const normalEased = eased
      const targetEased = 0.1 + 0.9 * (1 - Math.pow(1 - ((0.8 + slowProgress * 0.2 * slowFactor - 0.1) / 0.9), 3))
      eased = normalEased * (1 - slowProgress) + targetEased * slowProgress
      eased = Math.min(eased, 1)
    }

    this.rotation = this.startRotation + this.totalAngle * eased

    // Drunk: add sine wobble to rotation during spinning phase
    if (effects.drunk && (this.phase === 'spinning' || this.phase === 'ignition')) {
      const wobbleAmt = Math.sin(elapsed * 0.003) * 0.08 + Math.sin(elapsed * 0.007) * 0.04
      this.rotation += wobbleAmt
    }

    // === TICK SOUNDS ===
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
      case 'deceleration':
        if (!this.phaseTriggered.has('heartbeat')) {
          this.phaseTriggered.add('heartbeat')
          const beatInterval = setInterval(() => {
            if (this.phase === 'deceleration' || this.phase === 'edge') {
              soundManager.heartbeat(0.8)
            } else {
              clearInterval(beatInterval)
            }
          }, 800)
          this.intervals.push(beatInterval)
        }
        break

      case 'edge':
        this.fx.vignette()
        // Zoom pulse for tension
        this.fx.zoomPulse()
        break

      case 'reveal': {
        if (!this.phaseTriggered.has('reveal')) {
          this.phaseTriggered.add('reveal')
          soundManager.boom()
          soundManager.jackpot()
          this.fx.flash()
          this.fx.shakeViolent()
          // Shockwave from center
          const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
          if (canvas) {
            const rect = canvas.getBoundingClientRect()
            this.particles.emitShockwave(rect.width / 2, rect.height / 2)
          }

          // --- WAVE 2: REVEAL PHASE ---

          // Nuclear: nuclear flash + massive explosion particles
          if (this.spinData?.effects.nuclear) {
            this.fx.nuclearFlash()
            const canvasEl = document.querySelector('.wheel-canvas') as HTMLCanvasElement
            if (canvasEl) {
              const rect = canvasEl.getBoundingClientRect()
              const rcx = rect.width / 2
              const rcy = rect.height / 2
              this.particles.emitExplosion(rcx, rcy, 150)
              // extra fire ring
              for (let i = 0; i < 12; i++) {
                const a = (i / 12) * Math.PI * 2
                const dist = Math.min(rect.width, rect.height) * 0.35
                this.particles.emitFire(rcx + Math.cos(a) * dist, rcy + Math.sin(a) * dist, 8)
              }
              // delayed secondary explosion
              setTimeout(() => {
                this.particles.emitExplosion(rcx, rcy, 100)
                this.particles.emitRadial(rcx, rcy, 80)
              }, 200)
            }
          }

          // Jackpot mode: flag for overlay in WheelCanvas (handled externally)
          // (WheelCanvas reads spinData.effects.jackpot_mode directly)

          // --- WAVE 3: REVEAL PHASE ---

          // Shatter: glass shatter effect
          if (this.spinData?.effects.shatter) {
            this.fx.shatter()
          }

          // Mirror: flip screen briefly
          if (this.spinData?.effects.mirror) {
            this.fx.mirror(1500)
          }

          // Heartbreak: red shattering particles
          if (this.spinData?.effects.heartbreak) {
            const canvasEl = document.querySelector('.wheel-canvas') as HTMLCanvasElement
            if (canvasEl) {
              const rect = canvasEl.getBoundingClientRect()
              this.particles.emitHeartbreak(rect.width / 2, rect.height / 2, 30)
            }
          }

          // Celebration: big confetti burst on reveal
          if (this.spinData?.effects.celebration) {
            const canvasEl = document.querySelector('.wheel-canvas') as HTMLCanvasElement
            if (canvasEl) {
              const rect = canvasEl.getBoundingClientRect()
              this.particles.emitCelebration(rect.width / 2, rect.height / 2, 60)
              this.particles.emitCelebration(rect.width * 0.2, rect.height * 0.3, 30)
              this.particles.emitCelebration(rect.width * 0.8, rect.height * 0.3, 30)
            }
          }

          // Frozen: clear frozen flag on reveal
          this.activeEffects.frozen = false
          // Sniper: clear sniper flag on reveal
          this.activeEffects.sniper = false
          // Clear wave 3 renderer flags
          this.activeEffects.infrared = false
          this.activeEffects.hologram = false
          this.activeEffects.acid = false
          this.activeEffects.crt = false
        }
        break
      }

      case 'celebration':
        if (!this.phaseTriggered.has('celebration')) {
          this.phaseTriggered.add('celebration')
          soundManager.coins()
          const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
          if (canvas) {
            const rect = canvas.getBoundingClientRect()
            this.particles.emitExplosion(rect.width / 2, rect.height / 2, 120)
            this.particles.emitCoins(rect.width / 2, rect.height * 0.3, 40, rect.height)
            // side fireworks
            setTimeout(() => {
              this.particles.emitRadial(rect.width * 0.15, rect.height * 0.3, 60)
              this.particles.emitRadial(rect.width * 0.85, rect.height * 0.3, 60)
            }, 300)
            setTimeout(() => {
              this.particles.emitStars(rect.width / 2, rect.height * 0.2, 30)
              this.particles.emitCoins(rect.width * 0.3, rect.height * 0.2, 25, rect.height)
              this.particles.emitCoins(rect.width * 0.7, rect.height * 0.2, 25, rect.height)
              soundManager.coins()
            }, 600)
          }
          // Continuous mini bursts
          let burstCount = 0
          const burstInterval = setInterval(() => {
            burstCount++
            const canvas = document.querySelector('.wheel-canvas') as HTMLCanvasElement
            if (canvas) {
              const rect = canvas.getBoundingClientRect()
              const rx = rect.width * (0.1 + Math.random() * 0.8)
              const ry = rect.height * (0.1 + Math.random() * 0.4)
              this.particles.emitRadial(rx, ry, 25 + Math.random() * 30)
              if (burstCount % 2 === 0) this.particles.emitCoins(rx, ry, 10, rect.height)
            }
            if (burstCount >= 8) clearInterval(burstInterval)
          }, 250)
          this.intervals.push(burstInterval)
        }
        break
    }
  }

  isActive(): boolean {
    return this.spinData !== null
  }
}
