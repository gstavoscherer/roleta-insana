const SEGMENT_COLORS = [
  '#ff0044', '#1a1a2e', '#ff2d78', '#1a1a2e',
  '#ffd700', '#1a1a2e', '#00ccff', '#1a1a2e',
  '#ff00ff', '#1a1a2e', '#00ff88', '#1a1a2e',
]

const GOLDEN_COLORS = [
  '#ffd700', '#2a2000', '#ffcc00', '#2a2000',
  '#ffee44', '#2a2000', '#daa520', '#2a2000',
  '#fff8dc', '#2a2000', '#f0c040', '#2a2000',
]

const FROZEN_COLORS = [
  '#88ccff', '#0a1a2e', '#aaddff', '#0a1a2e',
  '#ffffff', '#0a1a2e', '#66bbee', '#0a1a2e',
  '#cceeff', '#0a1a2e', '#44aadd', '#0a1a2e',
]

const INFRARED_COLORS = [
  '#ff2200', '#330000', '#ff6600', '#330000',
  '#ffaa00', '#330000', '#ff4400', '#330000',
  '#ff0000', '#330000', '#ff8800', '#330000',
]

const HOLOGRAM_COLORS = [
  '#00ffcc44', '#00334422', '#00ffaa44', '#00334422',
  '#44ffdd44', '#00334422', '#00ddaa44', '#00334422',
  '#22eecc44', '#00334422', '#00ccaa44', '#00334422',
]

const GLOW_COLORS = [
  'rgba(255,0,68,0.6)', 'rgba(255,0,68,0.1)', 'rgba(255,45,120,0.6)', 'rgba(255,45,120,0.1)',
  'rgba(255,215,0,0.6)', 'rgba(255,215,0,0.1)', 'rgba(0,204,255,0.6)', 'rgba(0,204,255,0.1)',
  'rgba(255,0,255,0.6)', 'rgba(255,0,255,0.1)', 'rgba(0,255,136,0.6)', 'rgba(0,255,136,0.1)',
]

const GOLDEN_GLOW = [
  'rgba(255,215,0,0.8)', 'rgba(255,215,0,0.2)', 'rgba(255,204,0,0.8)', 'rgba(255,204,0,0.2)',
  'rgba(255,238,68,0.8)', 'rgba(255,238,68,0.2)', 'rgba(218,165,32,0.8)', 'rgba(218,165,32,0.2)',
  'rgba(255,248,220,0.8)', 'rgba(255,248,220,0.2)', 'rgba(240,192,64,0.8)', 'rgba(240,192,64,0.2)',
]

export interface WheelState {
  rotation: number
  names: string[]
  time: number
  golden?: boolean
  spotlight?: number // 0-1 progress
  speedDemon?: boolean
  spinCount?: number
  drunk?: boolean
  neonRave?: boolean
  rainbow?: boolean
  frozen?: boolean
  xRay?: boolean
  disco?: boolean
  sniper?: boolean
  sniperAngle?: number
  infrared?: boolean
  hologram?: boolean
  acid?: boolean
  crt?: boolean
}

export function drawWheel(ctx: CanvasRenderingContext2D, state: WheelState) {
  const { rotation, names, time, golden, spotlight, speedDemon, drunk, neonRave, rainbow, frozen, xRay, disco, sniper, sniperAngle, infrared, hologram, acid, crt } = state
  const dpr = window.devicePixelRatio || 1
  const w = ctx.canvas.width / dpr
  const h = ctx.canvas.height / dpr
  const cx = w / 2
  const cy = h / 2
  const radius = Math.min(w, h) * 0.28
  const count = names.length

  if (count === 0) {
    drawEmptyWheel(ctx, cx, cy, radius)
    return
  }

  // Determine active color mode (priority: xRay > infrared > hologram > frozen > golden > acid > neonRave > rainbow > disco > default)
  type ColorMode = 'xRay' | 'infrared' | 'hologram' | 'frozen' | 'golden' | 'acid' | 'neonRave' | 'rainbow' | 'disco' | 'default'
  let colorMode: ColorMode = 'default'
  if (xRay) colorMode = 'xRay'
  else if (infrared) colorMode = 'infrared'
  else if (hologram) colorMode = 'hologram'
  else if (frozen) colorMode = 'frozen'
  else if (golden) colorMode = 'golden'
  else if (acid) colorMode = 'acid'
  else if (neonRave) colorMode = 'neonRave'
  else if (rainbow) colorMode = 'rainbow'
  else if (disco) colorMode = 'disco'

  // Resolve colors and glows per-segment based on active mode
  function getSegmentColor(i: number): string {
    switch (colorMode) {
      case 'xRay': return 'transparent'
      case 'infrared': return INFRARED_COLORS[i % INFRARED_COLORS.length]
      case 'hologram': return HOLOGRAM_COLORS[i % HOLOGRAM_COLORS.length]
      case 'frozen': return FROZEN_COLORS[i % FROZEN_COLORS.length]
      case 'golden': return GOLDEN_COLORS[i % GOLDEN_COLORS.length]
      case 'acid': return `hsl(${time * 0.8 + i * 45}, 100%, 50%)`
      case 'neonRave': return `hsl(${time * 0.5 + i * 30}, 100%, 50%)`
      case 'rainbow': return `hsl(${time * 0.1 + i * (360 / count)}, 80%, 55%)`
      case 'disco': return `hsl(${(time * 0.3 + i * 47) % 360}, 100%, 50%)`
      default: return SEGMENT_COLORS[i % SEGMENT_COLORS.length]
    }
  }

  function getSegmentGlow(i: number): string {
    switch (colorMode) {
      case 'xRay': return 'rgba(0, 255, 0, 0.6)'
      case 'infrared': return `rgba(255, ${50 + (i % 6) * 30}, 0, 0.7)`
      case 'hologram': return 'rgba(0, 255, 200, 0.4)'
      case 'frozen': return 'rgba(136, 204, 255, 0.5)'
      case 'golden': return GOLDEN_GLOW[i % GOLDEN_GLOW.length]
      case 'acid': {
        const hue = (time * 0.8 + i * 45) % 360
        return `hsla(${hue}, 100%, 60%, 0.8)`
      }
      case 'neonRave': {
        const hue = (time * 0.5 + i * 30) % 360
        return `hsla(${hue}, 100%, 60%, 0.7)`
      }
      case 'rainbow': {
        const hue = (time * 0.1 + i * (360 / count)) % 360
        return `hsla(${hue}, 80%, 65%, 0.6)`
      }
      case 'disco': {
        const hue = (time * 0.3 + i * 47) % 360
        return `hsla(${hue}, 100%, 60%, 0.7)`
      }
      default: return GLOW_COLORS[i % GLOW_COLORS.length]
    }
  }

  ctx.save()
  ctx.translate(cx, cy)

  // Drunk: wobble offset and rotation
  if (drunk) {
    const wobbleX = (Math.random() - 0.5) * 6 // ±3px
    const wobbleY = (Math.random() - 0.5) * 6
    ctx.translate(wobbleX, wobbleY)
    const wobbleRot = Math.sin(time * 0.007) * 0.03
    ctx.rotate(wobbleRot)
  }

  ctx.rotate(rotation)

  const segAngle = (Math.PI * 2) / count

  // Speed demon: motion blur effect
  if (speedDemon) {
    ctx.globalAlpha = 0.15
    ctx.save()
    ctx.rotate(-0.05)
    for (let i = 0; i < count; i++) {
      const startAngle = i * segAngle
      const endAngle = startAngle + segAngle
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, radius, startAngle, endAngle)
      ctx.closePath()
      ctx.fillStyle = getSegmentColor(i)
      ctx.fill()
    }
    ctx.restore()
    ctx.globalAlpha = 1
  }

  for (let i = 0; i < count; i++) {
    const startAngle = i * segAngle
    const endAngle = startAngle + segAngle

    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, radius, startAngle, endAngle)
    ctx.closePath()

    if (colorMode === 'xRay') {
      // X-Ray: outline only, no fill
      ctx.strokeStyle = '#00ff00'
      ctx.lineWidth = 2
      ctx.shadowColor = 'rgba(0, 255, 0, 0.5)'
      ctx.shadowBlur = 8
      ctx.stroke()
      ctx.shadowBlur = 0
    } else {
      ctx.fillStyle = getSegmentColor(i)
      ctx.fill()
      ctx.strokeStyle = getSegmentGlow(i)
      ctx.lineWidth = 2
      ctx.stroke()
    }

    // Disco sparkle dots
    if (colorMode === 'disco') {
      ctx.save()
      for (let s = 0; s < 3; s++) {
        const sparkDist = radius * (0.3 + Math.random() * 0.5)
        const sparkAngle = startAngle + Math.random() * segAngle
        const sx = Math.cos(sparkAngle) * sparkDist
        const sy = Math.sin(sparkAngle) * sparkDist
        const sparkSize = Math.random() * 2 + 0.5
        ctx.beginPath()
        ctx.arc(sx, sy, sparkSize, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + Math.random() * 0.7})`
        ctx.fill()
      }
      ctx.restore()
    }

    // Draw segment names
    ctx.save()
    ctx.rotate(startAngle + segAngle / 2)
    ctx.textAlign = 'right'

    if (colorMode === 'xRay') {
      ctx.fillStyle = '#00ff00'
    } else if (colorMode === 'golden') {
      ctx.fillStyle = '#1a1a2e'
    } else if (colorMode === 'frozen') {
      ctx.fillStyle = '#0a1a2e'
    } else {
      ctx.fillStyle = '#ffffff'
    }

    ctx.font = `bold ${Math.max(12, Math.min(18, 300 / count))}px Orbitron`

    if (colorMode === 'xRay') {
      ctx.shadowColor = 'rgba(0, 255, 0, 0.8)'
    } else if (colorMode === 'golden') {
      ctx.shadowColor = 'rgba(255, 215, 0, 0.8)'
    } else if (colorMode === 'frozen') {
      ctx.shadowColor = 'rgba(136, 204, 255, 0.8)'
    } else {
      ctx.shadowColor = 'rgba(255, 0, 68, 0.8)'
    }
    ctx.shadowBlur = 10

    const trembleX = Math.sin(time * 0.01 + i * 1.7) * 1.5
    const trembleY = Math.cos(time * 0.013 + i * 2.3) * 1.5
    ctx.fillText(names[i], radius - 20 + trembleX, 6 + trembleY, radius - 40)
    ctx.shadowBlur = 0
    ctx.restore()
  }

  // Outer ring
  let ringColor: string
  let ringGlow: string
  if (colorMode === 'xRay') {
    ringColor = '#00ff00'
    ringGlow = 'rgba(0, 255, 0, 0.8)'
  } else if (colorMode === 'infrared') {
    ringColor = '#ff4400'
    ringGlow = 'rgba(255, 68, 0, 0.8)'
  } else if (colorMode === 'hologram') {
    ringColor = '#00ffcc'
    ringGlow = 'rgba(0, 255, 200, 0.8)'
  } else if (colorMode === 'frozen') {
    ringColor = '#88ccff'
    ringGlow = 'rgba(136, 204, 255, 0.8)'
  } else if (colorMode === 'golden') {
    ringColor = '#ffd700'
    ringGlow = 'rgba(255, 215, 0, 0.8)'
  } else if (colorMode === 'acid') {
    const hue = (time * 0.8) % 360
    ringColor = `hsl(${hue}, 100%, 50%)`
    ringGlow = `hsla(${hue}, 100%, 60%, 0.8)`
  } else {
    ringColor = '#ff0044'
    ringGlow = 'rgba(255, 0, 68, 0.8)'
  }

  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.strokeStyle = ringColor
  ctx.lineWidth = 3
  ctx.shadowColor = ringGlow
  ctx.shadowBlur = 20

  // Pulsing ring for golden
  if (colorMode === 'golden') {
    const pulse = 0.5 + Math.sin(time * 0.005) * 0.5
    ctx.shadowBlur = 20 + pulse * 30
  }
  ctx.stroke()
  ctx.shadowBlur = 0

  // Center hub
  ctx.beginPath()
  ctx.arc(0, 0, 20, 0, Math.PI * 2)
  if (colorMode === 'xRay') {
    // Transparent hub for x-ray
    ctx.fillStyle = 'transparent'
    ctx.fill()
    ctx.strokeStyle = '#00ff00'
    ctx.lineWidth = 2
    ctx.shadowColor = 'rgba(0, 255, 0, 0.8)'
    ctx.shadowBlur = 15
    ctx.stroke()
  } else if (colorMode === 'frozen') {
    ctx.fillStyle = '#0a1a2e'
    ctx.fill()
    ctx.strokeStyle = '#88ccff'
    ctx.lineWidth = 2
    ctx.shadowColor = 'rgba(136, 204, 255, 0.8)'
    ctx.shadowBlur = 15
    ctx.stroke()
  } else if (colorMode === 'golden') {
    ctx.fillStyle = '#2a2000'
    ctx.fill()
    ctx.strokeStyle = '#ffd700'
    ctx.lineWidth = 2
    ctx.shadowColor = 'rgba(255, 215, 0, 0.8)'
    ctx.shadowBlur = 15
    ctx.stroke()
  } else {
    ctx.fillStyle = '#0a0a0a'
    ctx.fill()
    ctx.strokeStyle = ringColor
    ctx.lineWidth = 2
    ctx.shadowColor = ringGlow
    ctx.shadowBlur = 15
    ctx.stroke()
  }

  // Golden center symbol
  if (colorMode === 'golden') {
    ctx.font = 'bold 16px Orbitron'
    ctx.fillStyle = '#ffd700'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('★', 0, 0)
  }
  ctx.shadowBlur = 0

  // LED phase multiplier: neonRave strobes faster
  const ledPhaseMultiplier = neonRave ? 0.02 : 0.003
  drawMarqueeLEDs(ctx, radius + 15, time, colorMode, ledPhaseMultiplier, disco)

  ctx.restore()

  drawPointer(ctx, cx, cy - radius - 5, time, colorMode === 'golden')

  // Spotlight effect
  if (spotlight && spotlight > 0) {
    drawSpotlight(ctx, cx, cy, radius, spotlight)
  }

  // Sniper crosshair overlay
  if (sniper) {
    drawSniperCrosshair(ctx, cx, cy, radius, time, sniperAngle ?? 0)
  }

  // Hologram scanlines overlay on wheel
  if (hologram) {
    ctx.save()
    ctx.globalAlpha = 0.15
    for (let y = cy - radius; y < cy + radius; y += 4) {
      ctx.fillStyle = '#00ffcc'
      ctx.fillRect(cx - radius, y, radius * 2, 1)
    }
    ctx.restore()
  }

  // CRT curvature effect
  if (crt) {
    ctx.save()
    ctx.globalAlpha = 0.08
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h))
    grad.addColorStop(0, 'transparent')
    grad.addColorStop(0.8, 'transparent')
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.5)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    ctx.restore()
  }
}

function drawMarqueeLEDs(
  ctx: CanvasRenderingContext2D,
  radius: number,
  time: number,
  colorMode: string,
  phaseMultiplier: number,
  disco?: boolean,
) {
  const ledCount = 36
  const phase = (time * phaseMultiplier) % (Math.PI * 2)

  let baseColor: [number, number, number]
  if (colorMode === 'xRay') {
    baseColor = [0, 255, 0]
  } else if (colorMode === 'frozen') {
    baseColor = [0, 128, 255]
  } else if (colorMode === 'golden') {
    baseColor = [255, 215, 0]
  } else {
    baseColor = [255, 0, 68]
  }

  for (let i = 0; i < ledCount; i++) {
    const angle = (i / ledCount) * Math.PI * 2
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    const brightness = Math.sin(angle * 3 + phase) > 0 ? 1 : 0.2

    let fillColor: string
    let shadowColor: string

    if (colorMode === 'neonRave') {
      const hue = (time * 0.5 + i * 30) % 360
      fillColor = `hsla(${hue}, 100%, 50%, ${brightness})`
      shadowColor = `hsla(${hue}, 100%, 60%, ${brightness * 0.8})`
    } else if (colorMode === 'rainbow') {
      const hue = (time * 0.1 + i * 10) % 360
      fillColor = `hsla(${hue}, 80%, 55%, ${brightness})`
      shadowColor = `hsla(${hue}, 80%, 65%, ${brightness * 0.8})`
    } else if (colorMode === 'disco') {
      const hue = (time * 0.3 + i * 47) % 360
      fillColor = `hsla(${hue}, 100%, 50%, ${brightness})`
      shadowColor = `hsla(${hue}, 100%, 60%, ${brightness * 0.9})`
    } else {
      fillColor = `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, ${brightness})`
      shadowColor = `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, ${brightness * 0.8})`
    }

    ctx.beginPath()
    ctx.arc(x, y, 3, 0, Math.PI * 2)
    ctx.fillStyle = fillColor
    ctx.shadowColor = shadowColor
    ctx.shadowBlur = disco ? brightness * 18 : brightness * 10
    ctx.fill()
    ctx.shadowBlur = 0
  }
}

function drawPointer(ctx: CanvasRenderingContext2D, x: number, y: number, _time: number, golden?: boolean) {
  ctx.save()
  ctx.translate(x, y)

  const color = golden ? '#ffd700' : '#ff0044'
  const glow = golden ? 'rgba(255, 215, 0, 0.8)' : 'rgba(255, 0, 68, 0.8)'

  ctx.beginPath()
  ctx.moveTo(0, 20)
  ctx.lineTo(-15, -10)
  ctx.lineTo(15, -10)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.shadowColor = glow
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

function drawSniperCrosshair(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  time: number,
  _sniperAngle: number,
) {
  const crossRadius = radius * 0.15
  const pulsingOpacity = 0.5 + Math.sin(time * 0.008) * 0.4

  ctx.save()
  ctx.globalAlpha = pulsingOpacity
  ctx.strokeStyle = '#ff0000'
  ctx.lineWidth = 1.5

  // Circle
  ctx.beginPath()
  ctx.arc(cx, cy - radius - 5, crossRadius, 0, Math.PI * 2)
  ctx.stroke()

  // Horizontal cross line
  ctx.beginPath()
  ctx.moveTo(cx - 20, cy - radius - 5)
  ctx.lineTo(cx + 20, cy - radius - 5)
  ctx.stroke()

  // Vertical cross line
  ctx.beginPath()
  ctx.moveTo(cx, cy - radius - 5 - 20)
  ctx.lineTo(cx, cy - radius - 5 + 20)
  ctx.stroke()

  ctx.restore()
}

function drawSpotlight(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, progress: number) {
  // Darkens edges, leaving a shrinking circle of light
  const spotRadius = radius * 2 * (1 - progress * 0.7) // shrinks to 30% of original
  const grad = ctx.createRadialGradient(cx, cy, spotRadius * 0.5, cx, cy, spotRadius)
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)')
  grad.addColorStop(0.7, `rgba(0, 0, 0, ${0.6 * progress})`)
  grad.addColorStop(1, `rgba(0, 0, 0, ${0.85 * progress})`)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, ctx.canvas.width / (window.devicePixelRatio || 1), ctx.canvas.height / (window.devicePixelRatio || 1))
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
