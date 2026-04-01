import { useRef, useEffect, useCallback } from 'react'
import { drawWheel } from './WheelRenderer'
import { SpinAnimator } from './SpinAnimator'
import { ParticleSystem } from './ParticleSystem'
import { ScreenEffects } from '../effects/ScreenEffects'
import { RevealSequence } from '../effects/RevealSequence'
import { checkPreSpinEggs, drawPreSpinOverlay, drawPostRevealOverlay } from '../effects/EasterEggs'
import { soundManager } from '../sounds/SoundManager'
import type { SpinStart } from '../types/messages'
import type { EasterEggResult } from '../effects/EasterEggs'

interface Props {
  names: string[]
  spinData: SpinStart | null
  onSpinComplete: () => void
}

export default function WheelCanvas({ names, spinData, onSpinComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const animFrameRef = useRef<number>(0)
  const particlesRef = useRef(new ParticleSystem())
  const fxRef = useRef<ScreenEffects | null>(null)
  const animatorRef = useRef<SpinAnimator | null>(null)
  const revealRef = useRef<RevealSequence | null>(null)
  const rotationRef = useRef(0)
  const lastTimeRef = useRef(0)
  const eggStartRef = useRef<number | null>(null)
  const eggRef = useRef<EasterEggResult | null>(null)
  const spinDataRef = useRef<SpinStart | null>(null)

  useEffect(() => {
    if (containerRef.current && !fxRef.current) {
      fxRef.current = new ScreenEffects(containerRef.current)
      animatorRef.current = new SpinAnimator(particlesRef.current, fxRef.current)
      revealRef.current = new RevealSequence(fxRef.current, particlesRef.current)
    }
  }, [])

  useEffect(() => {
    if (spinData && fxRef.current && animatorRef.current) {
      soundManager.init()
      spinDataRef.current = spinData

      animatorRef.current.onComplete = () => {
        const canvas = canvasRef.current
        if (canvas && spinDataRef.current) {
          const rect = canvas.getBoundingClientRect()
          revealRef.current!.start(
            spinDataRef.current.winner,
            rect.width / 2,
            rect.height / 2,
            rect.height,
          )
          setTimeout(() => onSpinComplete(), 5000)
        }
      }

      const egg = checkPreSpinEggs(spinData.effects, names, fxRef.current)
      if (egg.preSpinDelay > 0) {
        eggRef.current = egg
        eggStartRef.current = performance.now()
        setTimeout(() => {
          eggRef.current = null
          eggStartRef.current = null
          animatorRef.current!.start(spinData, rotationRef.current)
        }, egg.preSpinDelay)
      } else {
        animatorRef.current.start(spinData, rotationRef.current)
      }
    }
  }, [spinData, names, onSpinComplete])

  const animate = useCallback((timestamp: number) => {
    const canvas = canvasRef.current
    if (!canvas) {
      animFrameRef.current = requestAnimationFrame(animate)
      return
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      animFrameRef.current = requestAnimationFrame(animate)
      return
    }

    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)

    const dt = lastTimeRef.current ? (timestamp - lastTimeRef.current) / 1000 : 0.016
    lastTimeRef.current = timestamp
    ctx.clearRect(0, 0, rect.width, rect.height)

    const cx = rect.width / 2
    const cy = rect.height / 2
    const radius = Math.min(cx, cy) * 0.8

    if (animatorRef.current?.isActive()) {
      rotationRef.current = animatorRef.current.update(timestamp, cx, cy, radius)
    }

    drawWheel(ctx, { rotation: rotationRef.current, names, time: timestamp })

    particlesRef.current.update(dt, rect.height)
    particlesRef.current.draw(ctx)

    if (eggRef.current && eggStartRef.current) {
      drawPreSpinOverlay(ctx, eggRef.current, names, timestamp - eggStartRef.current)
    }

    if (revealRef.current?.isActive()) {
      revealRef.current.drawWinnerName(ctx)
      if (spinDataRef.current?.effects.combo) {
        drawPostRevealOverlay(ctx, spinDataRef.current.effects.combo, spinDataRef.current.winner, 0)
      }
    }

    if (!animatorRef.current?.isActive() && !revealRef.current?.isActive() && Math.random() < 0.02) {
      particlesRef.current.emitEmbers(cx + (Math.random() - 0.5) * radius * 2, cy + radius, 1)
    }

    animFrameRef.current = requestAnimationFrame(animate)
  }, [names])

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animFrameRef.current)
  }, [animate])

  return (
    <div ref={containerRef} className="wheel-container">
      <canvas
        ref={canvasRef}
        className="wheel-canvas"
        style={{ width: '100%', height: '100%', maxWidth: 600, maxHeight: 600 }}
      />
    </div>
  )
}
