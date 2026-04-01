export interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; size: number; color: string;
  type: 'spark' | 'ember' | 'fire' | 'coin' | 'smoke' | 'matrix';
  rotation?: number; rotationSpeed?: number; gravity?: number; bounciness?: number; text?: string;
}

export class ParticleSystem {
  particles: Particle[] = []
  private maxParticles = 2000

  emit(config: {
    x: number; y: number; count: number; type: Particle['type'];
    spread?: number; speed?: number; life?: number; size?: number;
    colors?: string[]; gravity?: number; bounciness?: number; text?: string;
  }) {
    const { x, y, count, type, spread = Math.PI * 2, speed = 5, life = 1, size = 3,
      colors = ['#ff0044', '#ff2d78', '#ffd700'], gravity = 0.1, bounciness = 0, text } = config

    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break
      const angle = Math.random() * spread - spread / 2 - Math.PI / 2
      const v = speed * (0.5 + Math.random() * 0.5)
      this.particles.push({
        x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
        life, maxLife: life, size: size * (0.5 + Math.random()), color: colors[Math.floor(Math.random() * colors.length)],
        type, rotation: Math.random() * Math.PI * 2, rotationSpeed: (Math.random() - 0.5) * 0.2,
        gravity, bounciness, text,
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

  update(dt: number, canvasHeight: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.x += p.vx * dt * 60; p.y += p.vy * dt * 60
      p.vy += (p.gravity ?? 0.1) * dt * 60
      p.life -= dt / (p.maxLife || 1)
      if (p.rotation !== undefined) p.rotation += (p.rotationSpeed ?? 0) * dt * 60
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
        case 'coin':
          ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2)
          ctx.fillStyle = p.color; ctx.shadowColor = 'rgba(255, 215, 0, 0.6)'; ctx.shadowBlur = 10; ctx.fill()
          ctx.fillStyle = '#000'; ctx.font = `bold ${p.size}px Orbitron`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
          ctx.fillText('$', 0, 0); break
        case 'smoke':
          ctx.beginPath(); ctx.arc(0, 0, p.size * (2 - alpha), 0, Math.PI * 2)
          ctx.fillStyle = `rgba(100, 100, 100, ${alpha * 0.3})`; ctx.fill(); break
        case 'matrix':
          ctx.fillStyle = `rgba(0, 255, 0, ${alpha})`; ctx.font = `${p.size * 3}px monospace`; ctx.textAlign = 'center'
          ctx.fillText(p.text || String.fromCharCode(0x30A0 + Math.random() * 96), 0, 0); break
      }
      ctx.restore()
    }
  }

  clear() { this.particles = [] }
}
