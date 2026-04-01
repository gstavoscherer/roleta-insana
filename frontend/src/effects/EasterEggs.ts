import type { SpinEffects } from '../types/messages'
import type { ScreenEffects } from './ScreenEffects'

export interface EasterEggResult {
  type: 'none' | 'again' | 'trilogy' | 'duel' | 'final_round' | 'solo' | 'chaos'
  preSpinDelay: number
}

export function checkPreSpinEggs(effects: SpinEffects, names: string[], _fx: ScreenEffects): EasterEggResult {
  if (effects.chaos) return { type: 'chaos', preSpinDelay: 2000 }
  if (effects.anime_duel) return { type: 'duel', preSpinDelay: 2000 }
  if (effects.final_round) return { type: 'final_round', preSpinDelay: 1500 }
  if (names.length === 1) return { type: 'solo', preSpinDelay: 0 }
  return { type: 'none', preSpinDelay: 0 }
}

export function drawPreSpinOverlay(
  ctx: CanvasRenderingContext2D,
  egg: EasterEggResult,
  names: string[],
  elapsed: number,
) {
  const w = ctx.canvas.width / (window.devicePixelRatio || 1)
  const h = ctx.canvas.height / (window.devicePixelRatio || 1)

  if (egg.type === 'chaos') {
    const progress = Math.min(elapsed / 2000, 1)
    // Flashing red/black background
    const flash = Math.sin(elapsed * 0.02) > 0
    ctx.fillStyle = flash ? `rgba(255, 0, 0, ${0.3 * progress})` : `rgba(0, 0, 0, ${0.8 * progress})`
    ctx.fillRect(0, 0, w, h)

    // Glitch lines
    for (let i = 0; i < 8; i++) {
      const ly = Math.random() * h
      const lh = 2 + Math.random() * 4
      ctx.fillStyle = `rgba(255, 0, 68, ${0.3 + Math.random() * 0.4})`
      ctx.fillRect(0, ly, w, lh)
    }

    // CHAOS MODE text
    ctx.font = `bold ${Math.min(56, w / 7)}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const glitchX = (Math.random() - 0.5) * 8
    const glitchY = (Math.random() - 0.5) * 8
    ctx.fillStyle = '#ff0044'
    ctx.shadowColor = 'rgba(255, 0, 68, 1)'
    ctx.shadowBlur = 40
    ctx.fillText('⚠ CHAOS MODE ⚠', w / 2 + glitchX, h / 2 - 30 + glitchY)
    // Subtitle
    ctx.font = `bold ${Math.min(24, w / 16)}px Orbitron`
    ctx.fillStyle = '#ffffff'
    ctx.shadowColor = 'rgba(255, 255, 255, 0.8)'
    ctx.shadowBlur = 20
    ctx.fillText('TUDO ATIVADO', w / 2, h / 2 + 30)
    ctx.shadowBlur = 0
  }

  if (egg.type === 'duel' && names.length === 2) {
    const progress = Math.min(elapsed / 2000, 1)
    ctx.fillStyle = `rgba(0, 0, 0, ${0.85 * progress})`
    ctx.fillRect(0, 0, w, h)

    // Animated line
    ctx.strokeStyle = '#ff0044'
    ctx.lineWidth = 3
    ctx.shadowColor = '#ff0044'
    ctx.shadowBlur = 30
    const lineH = h * progress
    ctx.beginPath()
    ctx.moveTo(w / 2, (h - lineH) / 2)
    ctx.lineTo(w / 2, (h + lineH) / 2)
    ctx.stroke()

    // Names slide in
    const slide = Math.min(progress * 2, 1)
    ctx.font = `bold ${Math.min(36, w / 12)}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ff0044'
    ctx.shadowColor = 'rgba(255, 0, 68, 0.8)'
    ctx.shadowBlur = 30
    ctx.fillText(names[0], w / 4 * slide, h / 2)
    ctx.fillText(names[1], w - (w / 4 * slide), h / 2)

    // VS with scale bounce
    if (progress > 0.4) {
      const vsProgress = (progress - 0.4) / 0.6
      const scale = 0.5 + vsProgress * 0.5 + Math.sin(vsProgress * Math.PI * 3) * 0.1
      ctx.font = `bold ${Math.min(72, w / 6)}px Orbitron`
      ctx.fillStyle = '#ffd700'
      ctx.shadowColor = 'rgba(255, 215, 0, 0.9)'
      ctx.shadowBlur = 40
      ctx.save()
      ctx.translate(w / 2, h / 2)
      ctx.scale(scale, scale)
      ctx.fillText('VS', 0, 0)
      ctx.restore()
    }
    ctx.shadowBlur = 0
  }

  if (egg.type === 'final_round') {
    const progress = Math.min(elapsed / 1500, 1)
    ctx.fillStyle = `rgba(0, 0, 0, ${0.8 * progress})`
    ctx.fillRect(0, 0, w, h)

    // Scan line effect
    const scanY = (elapsed * 0.3) % h
    ctx.fillStyle = 'rgba(255, 215, 0, 0.05)'
    ctx.fillRect(0, scanY, w, 3)

    ctx.font = `bold ${Math.min(52, w / 7)}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffd700'
    ctx.shadowColor = 'rgba(255, 215, 0, 0.9)'
    ctx.shadowBlur = 40
    const scale = 0.5 + progress * 0.5
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.scale(scale, scale)
    ctx.fillText('FINAL ROUND', 0, -20)
    ctx.font = `bold ${Math.min(28, w / 14)}px Orbitron`
    ctx.fillStyle = '#ffffff'
    ctx.shadowColor = 'rgba(255, 255, 255, 0.6)'
    ctx.fillText('PREPAREM-SE', 0, 30)
    ctx.restore()
    ctx.shadowBlur = 0
  }
}

export function drawPostRevealOverlay(
  ctx: CanvasRenderingContext2D,
  combo: number,
  _winner: string,
  elapsed: number,
) {
  const w = ctx.canvas.width / (window.devicePixelRatio || 1)
  const h = ctx.canvas.height / (window.devicePixelRatio || 1)

  if (combo === 2) {
    const glitchX = (Math.random() - 0.5) * 6
    const glitchY = (Math.random() - 0.5) * 4
    const pulse = 1 + Math.sin(elapsed * 0.01) * 0.08
    ctx.save()
    ctx.translate(w / 2 + glitchX, h * 0.28 + glitchY)
    ctx.scale(pulse, pulse)
    ctx.font = `bold ${Math.min(80, w / 5)}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ff0044'
    ctx.shadowColor = 'rgba(255, 0, 68, 1)'
    ctx.shadowBlur = 40
    ctx.fillText('AGAIN?!', 0, 0)
    ctx.restore()
    ctx.shadowBlur = 0
  }

  if (combo === 3) {
    const pulse = 1 + Math.sin(elapsed * 0.008) * 0.06
    ctx.save()
    ctx.translate(w / 2, h * 0.28)
    ctx.scale(pulse, pulse)
    ctx.font = `bold ${Math.min(80, w / 5)}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffd700'
    ctx.shadowColor = 'rgba(255, 215, 0, 0.9)'
    ctx.shadowBlur = 50
    ctx.fillText('TRILOGY', 0, 0)
    ctx.restore()
    ctx.shadowBlur = 0
  }

  if (combo === 4) {
    const pulse = 1 + Math.sin(elapsed * 0.01) * 0.1
    const glitch = (Math.random() - 0.5) * 6
    ctx.save()
    ctx.translate(w / 2 + glitch, h * 0.28)
    ctx.scale(pulse, pulse)
    ctx.font = `bold ${Math.min(80, w / 5)}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ff00ff'
    ctx.shadowColor = 'rgba(255, 0, 255, 1)'
    ctx.shadowBlur = 50
    ctx.fillText('LENDÁRIO', 0, 0)
    ctx.restore()
    ctx.shadowBlur = 0
  }

  if (combo >= 5) {
    // Rainbow cycling text
    const hue = (elapsed * 0.5) % 360
    const pulse = 1 + Math.sin(elapsed * 0.012) * 0.12
    const glitch = (Math.random() - 0.5) * 10
    ctx.save()
    ctx.translate(w / 2 + glitch, h * 0.28)
    ctx.scale(pulse, pulse)
    ctx.font = `bold ${Math.min(80, w / 5)}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = `hsl(${hue}, 100%, 60%)`
    ctx.shadowColor = `hsla(${hue}, 100%, 60%, 1)`
    ctx.shadowBlur = 60
    ctx.fillText(`x${combo} INSANO`, 0, 0)
    ctx.restore()
    ctx.shadowBlur = 0
  }
}
