import { useRef, useEffect, useCallback } from 'react'
import { drawWheel } from './WheelRenderer'
import { SpinAnimator } from './SpinAnimator'
import { ParticleSystem } from './ParticleSystem'
import { ScreenEffects } from '../effects/ScreenEffects'
import { RevealSequence } from '../effects/RevealSequence'
import { checkPreSpinEggs, drawPreSpinOverlay, drawPostRevealOverlay } from '../effects/EasterEggs'
import { soundManager } from '../sounds/SoundManager'
import type { SpinStart } from '../types/messages'

interface Props {
  names: string[]
  spinData: SpinStart | null
  onSpinComplete: () => void
}

export default function WheelCanvas({ names, spinData, onSpinComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animFrameRef = useRef<number>(0)
  const particlesRef = useRef(new ParticleSystem())
  const animatorRef = useRef<SpinAnimator | null>(null)
  const revealRef = useRef<RevealSequence | null>(null)
  const fxRef = useRef<ScreenEffects | null>(null)
  const rotationRef = useRef(0)
  const lastTimeRef = useRef(0)
  const spinDataRef = useRef<SpinStart | null>(null)
  const canvasSizeRef = useRef({ w: 0, h: 0 })
  const initRef = useRef(false)
  const preSpinRef = useRef<{ egg: ReturnType<typeof checkPreSpinEggs>; startTime: number; active: boolean }>({
    egg: { type: 'none', preSpinDelay: 0 }, startTime: 0, active: false
  })
  const countdownRef = useRef<{ active: boolean; startTime: number }>({ active: false, startTime: 0 })

  // Init
  useEffect(() => {
    if (!initRef.current) {
      initRef.current = true
      const roomEl = document.querySelector('.room') as HTMLElement
      const fx = new ScreenEffects(roomEl || document.body)
      fxRef.current = fx
      animatorRef.current = new SpinAnimator(particlesRef.current, fx)
      revealRef.current = new RevealSequence(particlesRef.current)
    }
  }, [])

  // Trigger spin
  useEffect(() => {
    if (spinData && animatorRef.current && fxRef.current) {
      soundManager.init()
      spinDataRef.current = spinData

      // Countdown overlay (before pre-spin eggs)
      if (spinData.effects.countdown) {
        countdownRef.current = { active: true, startTime: performance.now() }
        setTimeout(() => {
          countdownRef.current.active = false
          doPreSpinCheck(spinData)
        }, 2400) // 3-2-1 takes 2.4s
        return
      }

      doPreSpinCheck(spinData)
    }
  }, [spinData])

  const doPreSpinCheck = (data: SpinStart) => {
    if (!fxRef.current) return
    const egg = checkPreSpinEggs(data.effects, names, fxRef.current)
    if (egg.preSpinDelay > 0) {
      preSpinRef.current = { egg, startTime: performance.now(), active: true }
      setTimeout(() => {
        preSpinRef.current.active = false
        startSpin(data)
      }, egg.preSpinDelay)
    } else {
      startSpin(data)
    }
  }

  const startSpin = (data: SpinStart) => {
    if (!animatorRef.current) return

    animatorRef.current.onComplete = () => {
      const canvas = canvasRef.current
      if (canvas && spinDataRef.current) {
        const rect = canvas.getBoundingClientRect()
        revealRef.current!.start(spinDataRef.current.winner, rect.width / 2, rect.height / 2, rect.height)
        setTimeout(() => onSpinComplete(), 4000)
      }
    }

    animatorRef.current.start(data, rotationRef.current, names.length)
  }

  const animate = useCallback((timestamp: number) => {
    const canvas = canvasRef.current
    if (!canvas) { animFrameRef.current = requestAnimationFrame(animate); return }
    const ctx = canvas.getContext('2d')
    if (!ctx) { animFrameRef.current = requestAnimationFrame(animate); return }

    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    const targetW = Math.round(rect.width * dpr)
    const targetH = Math.round(rect.height * dpr)

    if (canvasSizeRef.current.w !== targetW || canvasSizeRef.current.h !== targetH) {
      canvas.width = targetW
      canvas.height = targetH
      canvasSizeRef.current = { w: targetW, h: targetH }
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const dt = lastTimeRef.current ? (timestamp - lastTimeRef.current) / 1000 : 0.016
    lastTimeRef.current = timestamp
    ctx.clearRect(0, 0, rect.width, rect.height)

    const cx = rect.width / 2
    const cy = rect.height / 2
    const radius = Math.min(rect.width, rect.height) * 0.28

    // Countdown overlay
    if (countdownRef.current.active) {
      drawWheel(ctx, { rotation: rotationRef.current, names, time: timestamp })
      particlesRef.current.update(dt, rect.height)
      particlesRef.current.draw(ctx)
      drawCountdownOverlay(ctx, rect.width, rect.height, timestamp - countdownRef.current.startTime)
      animFrameRef.current = requestAnimationFrame(animate)
      return
    }

    // Pre-spin overlay
    if (preSpinRef.current.active) {
      drawWheel(ctx, { rotation: rotationRef.current, names, time: timestamp })
      const elapsed = timestamp - preSpinRef.current.startTime
      drawPreSpinOverlay(ctx, preSpinRef.current.egg, names, elapsed)
      particlesRef.current.update(dt, rect.height)
      particlesRef.current.draw(ctx)
      animFrameRef.current = requestAnimationFrame(animate)
      return
    }

    // Update spin animation
    const animator = animatorRef.current
    if (animator?.isActive()) {
      rotationRef.current = animator.update(timestamp, cx, cy, radius)
    }

    // Draw wheel with effects
    const ae = animator?.activeEffects
    drawWheel(ctx, {
      rotation: rotationRef.current,
      names,
      time: timestamp,
      golden: ae?.golden,
      spotlight: ae?.spotlight ? ae.spotlightProgress : undefined,
      speedDemon: ae?.speedDemon,
      drunk: ae?.drunk,
      neonRave: ae?.neonRave,
      rainbow: ae?.rainbow,
      frozen: ae?.frozen,
      xRay: ae?.xRay,
      disco: ae?.disco,
      sniper: ae?.sniper,
      sniperAngle: ae?.sniperAngle,
      infrared: ae?.infrared,
      hologram: ae?.hologram,
      acid: ae?.acid,
      crt: ae?.crt,
    })

    // Draw particles
    particlesRef.current.update(dt, rect.height)
    particlesRef.current.draw(ctx)

    // Reveal overlay
    if (revealRef.current?.isActive()) {
      revealRef.current.drawWinnerName(ctx)

      // Post-reveal overlays
      if (spinDataRef.current?.effects.combo) {
        drawPostRevealOverlay(ctx, spinDataRef.current.effects.combo, spinDataRef.current.winner, timestamp)
      }

      // Jackpot overlay
      if (spinDataRef.current?.effects.jackpot_mode) {
        drawJackpotOverlay(ctx, rect.width, rect.height, timestamp)
      }
    }

    // Draw active effect indicators
    if (animator?.isActive() && spinDataRef.current) {
      drawEffectIndicators(ctx, spinDataRef.current, rect.width, timestamp)
    }

    // Idle embers
    if (!animator?.isActive() && !revealRef.current?.isActive() && Math.random() < 0.01) {
      particlesRef.current.emitEmbers(cx + (Math.random() - 0.5) * radius * 1.5, cy + radius * 0.8, 1)
    }

    animFrameRef.current = requestAnimationFrame(animate)
  }, [names])

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animFrameRef.current)
  }, [animate])

  return (
    <div className="wheel-container">
      <canvas ref={canvasRef} className="wheel-canvas" />
    </div>
  )
}

// === OVERLAYS ===

function drawCountdownOverlay(ctx: CanvasRenderingContext2D, w: number, h: number, elapsed: number) {
  const dpr = window.devicePixelRatio || 1
  const vw = w / dpr
  const vh = h / dpr

  // Dark background
  ctx.fillStyle = `rgba(0, 0, 0, 0.85)`
  ctx.fillRect(0, 0, vw, vh)

  // 3-2-1 GO
  const phase = Math.floor(elapsed / 600)
  const phaseProgress = (elapsed % 600) / 600
  const labels = ['3', '2', '1', 'GO!']
  if (phase >= labels.length) return

  const text = labels[phase]
  const isGo = phase === 3
  const scale = 0.3 + phaseProgress * 0.7
  const alpha = 1 - phaseProgress * 0.5

  ctx.save()
  ctx.translate(vw / 2, vh / 2)
  ctx.scale(scale, scale)
  ctx.globalAlpha = alpha

  ctx.font = `bold ${isGo ? 100 : 120}px Orbitron`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = isGo ? '#00ff88' : '#ff0044'
  ctx.shadowColor = isGo ? 'rgba(0, 255, 136, 1)' : 'rgba(255, 0, 68, 1)'
  ctx.shadowBlur = 60
  ctx.fillText(text, 0, 0)
  ctx.fillText(text, 0, 0) // double for glow

  ctx.restore()
  ctx.shadowBlur = 0
}

function drawJackpotOverlay(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  const dpr = window.devicePixelRatio || 1
  const vw = w / dpr
  const vh = h / dpr

  // Pulsing 777 below the winner name
  const pulse = 1 + Math.sin(time * 0.01) * 0.1
  const y = vh * 0.22

  ctx.save()
  ctx.translate(vw / 2, y)
  ctx.scale(pulse, pulse)

  ctx.font = `bold ${Math.min(48, vw / 10)}px Orbitron`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffd700'
  ctx.shadowColor = 'rgba(255, 215, 0, 1)'
  ctx.shadowBlur = 40
  ctx.fillText('🎰 JACKPOT 🎰', 0, 0)

  ctx.restore()
  ctx.shadowBlur = 0
}

// Draw active effect labels on screen
function drawEffectIndicators(ctx: CanvasRenderingContext2D, spinData: SpinStart, canvasWidth: number, time: number) {
  const w = canvasWidth
  const fx = spinData.effects
  const labels: { text: string; color: string }[] = []

  // Wave 1
  if (fx.chaos) labels.push({ text: 'CHAOS', color: '#ff0044' })
  if (fx.speed_demon) labels.push({ text: 'SPEED DEMON', color: '#ff4400' })
  if (fx.golden_spin) labels.push({ text: 'GOLDEN', color: '#ffd700' })
  if (fx.lightning) labels.push({ text: 'LIGHTNING', color: '#88aaff' })
  if (fx.earthquake) labels.push({ text: 'EARTHQUAKE', color: '#ff6600' })
  if (fx.blackout) labels.push({ text: 'BLACKOUT', color: '#666666' })
  if (fx.matrix_rain) labels.push({ text: 'MATRIX', color: '#00ff41' })
  if (fx.spotlight) labels.push({ text: 'SPOTLIGHT', color: '#ffffff' })
  // Wave 2
  if (fx.drunk) labels.push({ text: 'DRUNK', color: '#aa66ff' })
  if (fx.slow_mo) labels.push({ text: 'SLOW-MO', color: '#6688cc' })
  if (fx.neon_rave) labels.push({ text: 'NEON RAVE', color: '#ff00ff' })
  if (fx.rainbow) labels.push({ text: 'RAINBOW', color: `hsl(${(time * 0.2) % 360}, 100%, 60%)` })
  if (fx.tornado) labels.push({ text: 'TORNADO', color: '#88aacc' })
  if (fx.heartbeat_mode) labels.push({ text: 'HEARTBEAT', color: '#cc0000' })
  if (fx.sniper) labels.push({ text: 'SNIPER', color: '#ff2222' })
  if (fx.fireball) labels.push({ text: 'FIREBALL', color: '#ff6600' })
  if (fx.frozen) labels.push({ text: 'FROZEN', color: '#88ccff' })
  if (fx.glitch_world) labels.push({ text: 'GLITCH', color: '#00ffaa' })
  if (fx.jackpot_mode) labels.push({ text: 'JACKPOT', color: '#ffd700' })
  if (fx.nuclear) labels.push({ text: 'NUCLEAR', color: '#ffaa00' })
  if (fx.confetti_rain) labels.push({ text: 'CONFETTI', color: '#ff66aa' })
  if (fx.phantom) labels.push({ text: 'PHANTOM', color: '#8866bb' })
  if (fx.laser_show) labels.push({ text: 'LASER', color: '#00ff88' })
  if (fx.tsunami) labels.push({ text: 'TSUNAMI', color: '#0088ff' })
  if (fx.volcanic) labels.push({ text: 'VOLCANIC', color: '#ff3300' })
  if (fx.disco) labels.push({ text: 'DISCO', color: `hsl(${(time * 0.5) % 360}, 100%, 60%)` })
  if (fx.x_ray) labels.push({ text: 'X-RAY', color: '#00ff00' })
  // Wave 3
  if (fx.pixelate) labels.push({ text: 'PIXELATE', color: '#88aacc' })
  if (fx.starfield) labels.push({ text: 'STARFIELD', color: '#ccccff' })
  if (fx.hologram) labels.push({ text: 'HOLOGRAM', color: '#00ffcc' })
  if (fx.acid) labels.push({ text: 'ACID', color: `hsl(${(time * 0.8) % 360}, 100%, 60%)` })
  if (fx.snow) labels.push({ text: 'SNOW', color: '#ddeeff' })
  if (fx.rainstorm) labels.push({ text: 'RAINSTORM', color: '#4488ff' })
  if (fx.aurora) labels.push({ text: 'AURORA', color: '#44ff88' })
  if (fx.pulse_ring) labels.push({ text: 'PULSE RING', color: '#00ccff' })
  if (fx.vertigo) labels.push({ text: 'VERTIGO', color: '#ff88aa' })
  if (fx.infrared) labels.push({ text: 'INFRARED', color: '#ff4400' })
  if (fx.negative) labels.push({ text: 'NEGATIVE', color: '#ffffff' })
  if (fx.fireflies) labels.push({ text: 'FIREFLIES', color: '#88ff44' })
  if (fx.sandstorm) labels.push({ text: 'SANDSTORM', color: '#c2a040' })
  if (fx.underwater) labels.push({ text: 'UNDERWATER', color: '#0066aa' })
  if (fx.portal) labels.push({ text: 'PORTAL', color: '#9900ff' })
  if (fx.electric) labels.push({ text: 'ELECTRIC', color: '#44aaff' })
  if (fx.crt) labels.push({ text: 'CRT', color: '#77aa77' })
  if (fx.demon_mode) labels.push({ text: 'DEMON', color: '#cc0000' })
  if (fx.celebration) labels.push({ text: 'CELEBRATION', color: '#ff66aa' })
  if (fx.glitch_3d) labels.push({ text: '3D GLITCH', color: '#ff0066' })
  if (fx.eclipse) labels.push({ text: 'ECLIPSE', color: '#ff8800' })
  if (fx.magnetic) labels.push({ text: 'MAGNETIC', color: '#8888ff' })
  if (fx.shatter) labels.push({ text: 'SHATTER', color: '#aaccff' })
  if (fx.warp) labels.push({ text: 'WARP', color: '#aa44ff' })
  if (fx.blindfold) labels.push({ text: 'BLINDFOLD', color: '#666666' })
  if (fx.heartbreak) labels.push({ text: 'HEARTBREAK', color: '#ff2266' })
  if (fx.flames) labels.push({ text: 'FLAMES', color: '#ff4400' })
  if (fx.time_bomb) labels.push({ text: 'TIME BOMB', color: '#ffaa00' })
  if (fx.mirror) labels.push({ text: 'MIRROR', color: '#88ccff' })

  if (labels.length === 0) return

  const fontSize = Math.min(12, w / 35)
  ctx.font = `bold ${fontSize}px Orbitron`
  ctx.textAlign = 'right'

  // Show in a compact column, max 2 columns if many effects
  const maxPerCol = 12
  labels.forEach((label, i) => {
    const col = Math.floor(i / maxPerCol)
    const row = i % maxPerCol
    const y = 25 + row * (fontSize + 5)
    const x = w - 12 - col * (fontSize * 8)
    const pulse = 0.5 + Math.sin(time * 0.006 + i * 0.5) * 0.5

    ctx.globalAlpha = pulse
    ctx.fillStyle = label.color
    ctx.shadowColor = label.color
    ctx.shadowBlur = 8
    ctx.fillText(label.text, x, y)
    ctx.shadowBlur = 0
    ctx.globalAlpha = 1
  })
}
