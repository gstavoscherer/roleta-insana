import type { SpinEffects } from '../types/messages'
import type { ScreenEffects } from './ScreenEffects'

export interface EasterEggResult {
  type: 'none' | 'again' | 'trilogy' | 'duel' | 'final_round' | 'solo'
  preSpinDelay: number
}

export function checkPreSpinEggs(effects: SpinEffects, names: string[], _fx: ScreenEffects): EasterEggResult {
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

  if (egg.type === 'duel' && names.length === 2) {
    const progress = Math.min(elapsed / 2000, 1)
    ctx.fillStyle = `rgba(0, 0, 0, ${0.8 * progress})`
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#ff0044'
    ctx.lineWidth = 3
    ctx.shadowColor = '#ff0044'
    ctx.shadowBlur = 20
    ctx.beginPath()
    ctx.moveTo(w / 2, 0)
    ctx.lineTo(w / 2, h)
    ctx.stroke()
    ctx.font = `bold ${Math.min(36, w / 12)}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ff0044'
    ctx.shadowColor = 'rgba(255, 0, 68, 0.8)'
    ctx.shadowBlur = 30
    ctx.fillText(names[0], w / 4, h / 2)
    ctx.fillText(names[1], (w * 3) / 4, h / 2)
    ctx.font = `bold ${Math.min(60, w / 8)}px Orbitron`
    ctx.fillStyle = '#ffd700'
    ctx.shadowColor = 'rgba(255, 215, 0, 0.8)'
    ctx.fillText('VS', w / 2, h / 2)
    ctx.shadowBlur = 0
  }

  if (egg.type === 'final_round') {
    const progress = Math.min(elapsed / 1500, 1)
    ctx.fillStyle = `rgba(0, 0, 0, ${0.7 * progress})`
    ctx.fillRect(0, 0, w, h)
    ctx.font = `bold ${Math.min(48, w / 8)}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffd700'
    ctx.shadowColor = 'rgba(255, 215, 0, 0.8)'
    ctx.shadowBlur = 30
    const scale = 0.5 + progress * 0.5
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.scale(scale, scale)
    ctx.fillText('FINAL ROUND', 0, 0)
    ctx.restore()
    ctx.shadowBlur = 0
  }
}

export function drawPostRevealOverlay(
  ctx: CanvasRenderingContext2D,
  combo: number,
  _winner: string,
  _elapsed: number,
) {
  const w = ctx.canvas.width / (window.devicePixelRatio || 1)
  const h = ctx.canvas.height / (window.devicePixelRatio || 1)

  if (combo === 2) {
    const glitchOffset = Math.random() * 4 - 2
    ctx.font = `bold ${Math.min(72, w / 6)}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ff0044'
    ctx.shadowColor = 'rgba(255, 0, 68, 0.8)'
    ctx.shadowBlur = 30
    ctx.fillText('AGAIN?!', w / 2 + glitchOffset, h * 0.3)
    ctx.shadowBlur = 0
  }

  if (combo >= 3) {
    ctx.font = `bold ${Math.min(72, w / 6)}px Orbitron`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffd700'
    ctx.shadowColor = 'rgba(255, 215, 0, 0.8)'
    ctx.shadowBlur = 40
    ctx.fillText('TRILOGY', w / 2, h * 0.3)
    ctx.shadowBlur = 0
  }
}
