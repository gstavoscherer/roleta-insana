export interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; size: number; color: string;
  type: 'spark' | 'ember' | 'fire' | 'coin' | 'smoke' | 'matrix' | 'lightning' | 'star' | 'shockwave' | 'trail';
  rotation?: number; rotationSpeed?: number; gravity?: number; bounciness?: number; text?: string;
  extra?: number; // multipurpose (shockwave radius, trail length, etc.)
}

export class ParticleSystem {
  particles: Particle[] = []
  private maxParticles = 3000

  emit(config: {
    x: number; y: number; count: number; type: Particle['type'];
    spread?: number; speed?: number; life?: number; size?: number;
    colors?: string[]; gravity?: number; bounciness?: number; text?: string; extra?: number;
  }) {
    const { x, y, count, type, spread = Math.PI * 2, speed = 5, life = 1, size = 3,
      colors = ['#ff0044', '#ff2d78', '#ffd700'], gravity = 0.1, bounciness = 0, text, extra } = config

    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break
      const angle = Math.random() * spread - spread / 2 - Math.PI / 2
      const v = speed * (0.5 + Math.random() * 0.5)
      this.particles.push({
        x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
        life, maxLife: life, size: size * (0.5 + Math.random()), color: colors[Math.floor(Math.random() * colors.length)],
        type, rotation: Math.random() * Math.PI * 2, rotationSpeed: (Math.random() - 0.5) * 0.2,
        gravity, bounciness, text, extra,
      })
    }
  }

  emitSparks(x: number, y: number, count = 5) {
    this.emit({ x, y, count, type: 'spark', spread: Math.PI * 0.8, speed: 8, life: 0.5, size: 2,
      colors: ['#ff4400', '#ffaa00', '#ffffff', '#ff0044'], gravity: 0.15 })
  }

  emitEmbers(x: number, y: number, count = 2) {
    this.emit({ x, y, count, type: 'ember', spread: Math.PI * 0.5, speed: 1, life: 3, size: 2,
      colors: ['#ff4400', '#ff6600', '#ff0044'], gravity: -0.02 })
  }

  emitFire(x: number, y: number, count = 3) {
    this.emit({ x, y, count, type: 'fire', spread: Math.PI * 0.6, speed: 3, life: 0.8, size: 6,
      colors: ['#ff4400', '#ff6600', '#ff0000', '#ffaa00'], gravity: -0.05 })
  }

  emitCoins(x: number, y: number, count: number, _canvasHeight: number) {
    this.emit({ x, y, count, type: 'coin', spread: Math.PI, speed: 10, life: 5, size: 8,
      colors: ['#ffd700', '#ffaa00', '#fff4b0'], gravity: 0.25, bounciness: 0.5, text: '$' })
  }

  emitRadial(x: number, y: number, count: number) {
    this.emit({ x, y, count, type: 'spark', spread: Math.PI * 2, speed: 15, life: 2, size: 4,
      colors: ['#ff0044', '#ff2d78', '#ffd700', '#00ccff', '#ff00ff', '#00ff88'], gravity: 0.08 })
  }

  emitLightning(x: number, y: number, count = 8) {
    this.emit({ x, y, count, type: 'lightning', spread: Math.PI * 0.4, speed: 20, life: 0.3, size: 3,
      colors: ['#b4c8ff', '#ffffff', '#88aaff', '#ddeeff'], gravity: 0.3 })
    // small sparks around the bolt
    this.emit({ x, y, count: count * 3, type: 'spark', spread: Math.PI * 2, speed: 12, life: 0.4, size: 2,
      colors: ['#b4c8ff', '#ffffff', '#6688ff'], gravity: 0.15 })
  }

  emitFireTrail(x: number, y: number, count = 5) {
    this.emit({ x, y, count, type: 'trail', spread: Math.PI * 0.3, speed: 2, life: 0.6, size: 5,
      colors: ['#ff4400', '#ff6600', '#ffaa00', '#ff0000'], gravity: -0.03 })
  }

  emitStars(x: number, y: number, count = 10) {
    this.emit({ x, y, count, type: 'star', spread: Math.PI * 2, speed: 8, life: 2, size: 6,
      colors: ['#ffd700', '#ffee88', '#ffffff', '#ffaa00'], gravity: 0.05 })
  }

  emitShockwave(x: number, y: number) {
    this.particles.push({
      x, y, vx: 0, vy: 0, life: 1, maxLife: 1, size: 5, color: '#ff0044',
      type: 'shockwave', gravity: 0, extra: 0,
    })
  }

  emitMatrix(x: number, _y: number, count = 20) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break
      const col = x * (0.1 + Math.random() * 0.9 * 2) // spread across width
      this.particles.push({
        x: col, y: -10 - Math.random() * 200,
        vx: 0, vy: 3 + Math.random() * 5,
        life: 1, maxLife: 1, size: 5, color: '#00ff41',
        type: 'matrix', gravity: 0, rotation: 0, rotationSpeed: 0,
        text: String.fromCharCode(0x30A0 + Math.floor(Math.random() * 96)),
      })
    }
  }

  emitGoldenBurst(x: number, y: number, count = 40) {
    this.emit({ x, y, count, type: 'star', spread: Math.PI * 2, speed: 12, life: 2.5, size: 5,
      colors: ['#ffd700', '#ffcc00', '#ffee44', '#fff8dc', '#daa520'], gravity: 0.06 })
    this.emit({ x, y, count: count / 2, type: 'spark', spread: Math.PI * 2, speed: 18, life: 1.5, size: 3,
      colors: ['#ffd700', '#ffffff', '#ffee88'], gravity: 0.08 })
  }

  emitExplosion(x: number, y: number, count = 80) {
    // shockwave ring
    this.emitShockwave(x, y)
    // big radial burst
    this.emit({ x, y, count, type: 'spark', spread: Math.PI * 2, speed: 20, life: 1.5, size: 5,
      colors: ['#ff0044', '#ff2d78', '#ffd700', '#ffffff', '#ff4400', '#00ccff'], gravity: 0.1 })
    // fire
    this.emitFire(x, y, 15)
    // smoke
    this.emit({ x, y, count: 10, type: 'smoke', spread: Math.PI * 2, speed: 3, life: 2, size: 10,
      colors: ['#444444'], gravity: -0.02 })
  }

  update(dt: number, canvasHeight: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.x += p.vx * dt * 60; p.y += p.vy * dt * 60
      p.vy += (p.gravity ?? 0.1) * dt * 60
      p.life -= dt / (p.maxLife || 1)
      if (p.rotation !== undefined) p.rotation += (p.rotationSpeed ?? 0) * dt * 60
      if (p.type === 'shockwave') p.extra = (p.extra ?? 0) + dt * 400 // expand radius
      if (p.bounciness && p.y > canvasHeight - p.size) {
        p.y = canvasHeight - p.size; p.vy *= -p.bounciness; p.vx *= 0.9
      }
      if (p.life <= 0) this.particles.splice(i, 1)
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife)
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p.x, p.y)
      if (p.rotation) ctx.rotate(p.rotation)

      switch (p.type) {
        case 'spark':
          ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2)
          ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = p.size * 3; ctx.fill(); break
        case 'ember':
          ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2)
          ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = p.size * 5; ctx.fill(); break
        case 'fire':
          ctx.beginPath(); ctx.arc(0, 0, p.size * alpha, 0, Math.PI * 2)
          ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = p.size * 4; ctx.fill(); break
        case 'trail': {
          const trailLen = p.size * 3
          const grad = ctx.createLinearGradient(0, 0, -p.vx * trailLen * 0.1, -p.vy * trailLen * 0.1)
          grad.addColorStop(0, p.color)
          grad.addColorStop(1, 'transparent')
          ctx.strokeStyle = grad; ctx.lineWidth = p.size * alpha; ctx.lineCap = 'round'
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-p.vx * trailLen * 0.1, -p.vy * trailLen * 0.1)
          ctx.shadowColor = p.color; ctx.shadowBlur = p.size * 3; ctx.stroke(); break
        }
        case 'coin':
          ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2)
          ctx.fillStyle = p.color; ctx.shadowColor = 'rgba(255, 215, 0, 0.6)'; ctx.shadowBlur = 10; ctx.fill()
          ctx.fillStyle = '#000'; ctx.font = `bold ${p.size}px Orbitron`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
          ctx.fillText('$', 0, 0); break
        case 'smoke':
          ctx.beginPath(); ctx.arc(0, 0, p.size * (2 - alpha), 0, Math.PI * 2)
          ctx.fillStyle = `rgba(100, 100, 100, ${alpha * 0.3})`; ctx.fill(); break
        case 'matrix':
          ctx.fillStyle = `rgba(0, 255, 65, ${alpha})`
          ctx.shadowColor = '#00ff41'; ctx.shadowBlur = 8
          ctx.font = `${p.size * 3}px monospace`; ctx.textAlign = 'center'
          ctx.fillText(p.text || String.fromCharCode(0x30A0 + Math.random() * 96), 0, 0); break
        case 'lightning': {
          // jagged bolt segment
          ctx.strokeStyle = p.color; ctx.lineWidth = p.size * alpha; ctx.lineCap = 'round'
          ctx.shadowColor = '#b4c8ff'; ctx.shadowBlur = 15
          ctx.beginPath(); ctx.moveTo(0, 0)
          const segments = 3
          let lx = 0, ly = 0
          for (let s = 0; s < segments; s++) {
            lx += (Math.random() - 0.5) * 20
            ly += 8 + Math.random() * 12
            ctx.lineTo(lx, ly)
          }
          ctx.stroke(); break
        }
        case 'star': {
          // 5-pointed star
          ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = p.size * 3
          ctx.beginPath()
          for (let s = 0; s < 10; s++) {
            const r = s % 2 === 0 ? p.size : p.size * 0.4
            const a = (s * Math.PI) / 5 - Math.PI / 2
            if (s === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
          }
          ctx.closePath(); ctx.fill(); break
        }
        case 'shockwave': {
          const radius = p.extra ?? 0
          ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2)
          ctx.strokeStyle = p.color; ctx.lineWidth = 3 * alpha
          ctx.shadowColor = p.color; ctx.shadowBlur = 20
          ctx.stroke(); break
        }
      }
      ctx.restore()
    }
  }

  // === WAVE 3 EMITTERS ===

  emitSnow(x: number, y: number, count = 5) {
    this.emit({ x, y, count, type: 'spark', spread: Math.PI * 0.3, speed: 1.5, life: 4, size: 3,
      colors: ['#ffffff', '#ddeeff', '#cceeff', '#eef8ff'], gravity: 0.02 })
  }

  emitRain(x: number, y: number, count = 8) {
    this.emit({ x, y, count, type: 'trail', spread: Math.PI * 0.2, speed: 15, life: 0.5, size: 2,
      colors: ['#4488ff', '#6699ff', '#88bbff'], gravity: 0.3 })
  }

  emitFireflies(x: number, y: number, count = 3) {
    this.emit({ x, y, count, type: 'ember', spread: Math.PI * 2, speed: 0.8, life: 4, size: 2,
      colors: ['#88ff44', '#aaff66', '#ccff88', '#ffff44'], gravity: -0.01 })
  }

  emitSand(x: number, y: number, count = 6) {
    this.emit({ x, y, count, type: 'spark', spread: Math.PI * 0.4, speed: 8, life: 1.5, size: 2,
      colors: ['#c2a040', '#d4b050', '#a08830', '#e8cc66'], gravity: 0.08 })
  }

  emitBubbles(x: number, y: number, count = 4) {
    this.emit({ x, y, count, type: 'ember', spread: Math.PI * 0.6, speed: 2, life: 3, size: 5,
      colors: ['#66aaff55', '#88ccff44', '#aaddff33'], gravity: -0.04 })
  }

  emitPortal(x: number, y: number, count = 8) {
    this.emit({ x, y, count, type: 'spark', spread: Math.PI * 2, speed: 6, life: 1.5, size: 3,
      colors: ['#9900ff', '#bb44ff', '#dd88ff', '#ff00ff', '#6600cc'], gravity: 0.02 })
  }

  emitElectric(x: number, y: number, count = 6) {
    this.emit({ x, y, count, type: 'lightning', spread: Math.PI * 2, speed: 15, life: 0.3, size: 2,
      colors: ['#44aaff', '#66ccff', '#88eeff', '#ffffff'], gravity: 0.1 })
  }

  emitHeartbreak(x: number, y: number, count = 8) {
    this.emit({ x, y, count, type: 'spark', spread: Math.PI * 2, speed: 10, life: 1.5, size: 4,
      colors: ['#ff0044', '#ff2266', '#ff4488', '#cc0033'], gravity: 0.12 })
  }

  emitFlames(x: number, y: number, count = 4) {
    this.emit({ x, y, count, type: 'fire', spread: Math.PI * 0.4, speed: 4, life: 1, size: 8,
      colors: ['#ff2200', '#ff4400', '#ff6600', '#ffaa00', '#ff0000'], gravity: -0.08 })
  }

  emitCelebration(x: number, y: number, count = 15) {
    this.emit({ x, y, count, type: 'spark', spread: Math.PI * 2, speed: 12, life: 2.5, size: 4,
      colors: ['#ff0044', '#ffd700', '#00ccff', '#ff00ff', '#00ff88', '#ff6600', '#aa00ff'], gravity: 0.08 })
  }

  emitStarfield(x: number, y: number, count = 10) {
    this.emit({ x, y, count, type: 'star', spread: Math.PI * 2, speed: 20, life: 1.5, size: 2,
      colors: ['#ffffff', '#eeeeff', '#ddddff', '#ccccff'], gravity: 0 })
  }

  emitPulseRing(x: number, y: number) {
    this.particles.push({
      x, y, vx: 0, vy: 0, life: 1.5, maxLife: 1.5, size: 3, color: '#00ccff',
      type: 'shockwave', gravity: 0, extra: 0,
    })
  }

  emitMagnetic(x: number, y: number, count = 6) {
    // Particles that converge inward (negative speed)
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break
      const angle = Math.random() * Math.PI * 2
      const dist = 150 + Math.random() * 200
      this.particles.push({
        x: x + Math.cos(angle) * dist, y: y + Math.sin(angle) * dist,
        vx: -Math.cos(angle) * 5, vy: -Math.sin(angle) * 5,
        life: 1, maxLife: 1, size: 3, color: ['#ff0044', '#00ccff', '#ffd700'][Math.floor(Math.random() * 3)],
        type: 'spark', gravity: 0,
      })
    }
  }

  clear() { this.particles = [] }
}
