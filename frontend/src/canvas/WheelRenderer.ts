const SEGMENT_COLORS = [
  '#ff0044', '#1a1a2e', '#ff2d78', '#1a1a2e',
  '#ffd700', '#1a1a2e', '#00ccff', '#1a1a2e',
  '#ff00ff', '#1a1a2e', '#00ff88', '#1a1a2e',
]

const GLOW_COLORS = [
  'rgba(255,0,68,0.6)', 'rgba(255,0,68,0.1)', 'rgba(255,45,120,0.6)', 'rgba(255,45,120,0.1)',
  'rgba(255,215,0,0.6)', 'rgba(255,215,0,0.1)', 'rgba(0,204,255,0.6)', 'rgba(0,204,255,0.1)',
  'rgba(255,0,255,0.6)', 'rgba(255,0,255,0.1)', 'rgba(0,255,136,0.6)', 'rgba(0,255,136,0.1)',
]

export interface WheelState {
  rotation: number
  names: string[]
  time: number
}

export function drawWheel(ctx: CanvasRenderingContext2D, state: WheelState) {
  const { rotation, names, time } = state
  const dpr = window.devicePixelRatio || 1
  const w = ctx.canvas.width / dpr
  const h = ctx.canvas.height / dpr
  const cx = w / 2
  const cy = h / 2
  // Size based on the smaller dimension, with padding
  const radius = Math.min(w, h) * 0.28
  const count = names.length

  if (count === 0) {
    drawEmptyWheel(ctx, cx, cy, radius)
    return
  }

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(rotation)

  const segAngle = (Math.PI * 2) / count

  for (let i = 0; i < count; i++) {
    const startAngle = i * segAngle
    const endAngle = startAngle + segAngle
    const colorIdx = i % SEGMENT_COLORS.length

    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, radius, startAngle, endAngle)
    ctx.closePath()
    ctx.fillStyle = SEGMENT_COLORS[colorIdx]
    ctx.fill()

    ctx.strokeStyle = GLOW_COLORS[colorIdx]
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.save()
    ctx.rotate(startAngle + segAngle / 2)
    ctx.textAlign = 'right'
    ctx.fillStyle = '#ffffff'
    ctx.font = `bold ${Math.max(12, Math.min(18, 300 / count))}px Orbitron`
    ctx.shadowColor = 'rgba(255, 0, 68, 0.8)'
    ctx.shadowBlur = 10

    const trembleX = Math.sin(time * 0.01 + i * 1.7) * 1.5
    const trembleY = Math.cos(time * 0.013 + i * 2.3) * 1.5
    ctx.fillText(names[i], radius - 20 + trembleX, 6 + trembleY, radius - 40)
    ctx.shadowBlur = 0
    ctx.restore()
  }

  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.strokeStyle = '#ff0044'
  ctx.lineWidth = 3
  ctx.shadowColor = 'rgba(255, 0, 68, 0.8)'
  ctx.shadowBlur = 20
  ctx.stroke()
  ctx.shadowBlur = 0

  ctx.beginPath()
  ctx.arc(0, 0, 20, 0, Math.PI * 2)
  ctx.fillStyle = '#0a0a0a'
  ctx.fill()
  ctx.strokeStyle = '#ff0044'
  ctx.lineWidth = 2
  ctx.shadowColor = 'rgba(255, 0, 68, 0.6)'
  ctx.shadowBlur = 15
  ctx.stroke()
  ctx.shadowBlur = 0

  drawMarqueeLEDs(ctx, radius + 15, time)

  ctx.restore()

  drawPointer(ctx, cx, cy - radius - 5, time)
}

function drawMarqueeLEDs(ctx: CanvasRenderingContext2D, radius: number, time: number) {
  const ledCount = 36
  const phase = (time * 0.003) % (Math.PI * 2)
  for (let i = 0; i < ledCount; i++) {
    const angle = (i / ledCount) * Math.PI * 2
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    const brightness = Math.sin(angle * 3 + phase) > 0 ? 1 : 0.2

    ctx.beginPath()
    ctx.arc(x, y, 3, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(255, 0, 68, ${brightness})`
    ctx.shadowColor = `rgba(255, 0, 68, ${brightness * 0.8})`
    ctx.shadowBlur = brightness * 10
    ctx.fill()
    ctx.shadowBlur = 0
  }
}

function drawPointer(ctx: CanvasRenderingContext2D, x: number, y: number, _time: number) {
  ctx.save()
  ctx.translate(x, y)

  ctx.beginPath()
  ctx.moveTo(0, 20)
  ctx.lineTo(-15, -10)
  ctx.lineTo(15, -10)
  ctx.closePath()
  ctx.fillStyle = '#ff0044'
  ctx.shadowColor = 'rgba(255, 0, 68, 0.8)'
  ctx.shadowBlur = 20
  ctx.fill()
  ctx.shadowBlur = 0

  for (let i = 0; i < 3; i++) {
    const sparkX = (Math.random() - 0.5) * 10
    const sparkY = 20 + Math.random() * 8
    const sparkSize = Math.random() * 2 + 1
    ctx.beginPath()
    ctx.arc(sparkX, sparkY, sparkSize, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(255, ${150 + Math.random() * 105}, 0, ${0.5 + Math.random() * 0.5})`
    ctx.fill()
  }

  ctx.restore()
}

function drawEmptyWheel(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.save()
  ctx.translate(cx, cy)

  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255, 0, 68, 0.2)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.font = 'bold 16px Orbitron'
  ctx.fillStyle = 'rgba(255, 0, 68, 0.4)'
  ctx.textAlign = 'center'
  ctx.fillText('Adicione nomes...', 0, 0)

  ctx.restore()
}
