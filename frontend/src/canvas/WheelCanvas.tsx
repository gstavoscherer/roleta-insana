import { useRef, useEffect, useCallback } from 'react'
import { drawWheel } from './WheelRenderer'
import { SpinAnimator } from './SpinAnimator'
import { ParticleSystem } from './ParticleSystem'
import { ScreenEffects } from '../effects/ScreenEffects'
import { RevealSequence } from '../effects/RevealSequence'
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
  const rotationRef = useRef(0)
  const lastTimeRef = useRef(0)
  const spinDataRef = useRef<SpinStart | null>(null)
  const canvasSizeRef = useRef({ w: 0, h: 0 })
  const initRef = useRef(false)

  // Init
  useEffect(() => {
    if (!initRef.current) {
      initRef.current = true
      const roomEl = document.querySelector('.room') as HTMLElement
      const fx = new ScreenEffects(roomEl || document.body)
      animatorRef.current = new SpinAnimator(particlesRef.current, fx)
      revealRef.current = new RevealSequence(particlesRef.current)
    }
  }, [])

  // Trigger spin
  useEffect(() => {
    if (spinData && animatorRef.current) {
      soundManager.init()
      spinDataRef.current = spinData

      animatorRef.current.onComplete = () => {
        const canvas = canvasRef.current
        if (canvas && spinDataRef.current) {
          const rect = canvas.getBoundingClientRect()
          revealRef.current!.start(spinDataRef.current.winner, rect.width / 2, rect.height / 2, rect.height)
          setTimeout(() => onSpinComplete(), 6500)
        }
      }

      animatorRef.current.start(spinData, rotationRef.current, names.length)
    }
  }, [spinData])

  const animate = useCallback((timestamp: number) => {
    const canvas = canvasRef.current
    if (!canvas) { animFrameRef.current = requestAnimationFrame(animate); return }
    const ctx = canvas.getContext('2d')
    if (!ctx) { animFrameRef.current = requestAnimationFrame(animate); return }

    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    const targetW = Math.round(rect.width * dpr)
    const targetH = Math.round(rect.height * dpr)

    // Only resize when dimensions actually change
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

    // Update spin animation
    if (animatorRef.current?.isActive()) {
      rotationRef.current = animatorRef.current.update(timestamp, cx, cy, radius)
    }

    // Draw wheel
    drawWheel(ctx, { rotation: rotationRef.current, names, time: timestamp })

    // Draw particles
    particlesRef.current.update(dt, rect.height)
    particlesRef.current.draw(ctx)

    // Reveal overlay
    if (revealRef.current?.isActive()) {
      revealRef.current.drawWinnerName(ctx)
    }

    // Idle embers (subtle, only when not spinning)
    if (!animatorRef.current?.isActive() && !revealRef.current?.isActive() && Math.random() < 0.01) {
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
