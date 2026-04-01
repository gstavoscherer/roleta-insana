export class ScreenEffects {
  private container: HTMLElement

  constructor(container: HTMLElement) {
    this.container = container
    this.injectStyles()
  }

  private injectStyles() {
    if (document.getElementById('screen-effects-css')) return
    const style = document.createElement('style')
    style.id = 'screen-effects-css'
    style.textContent = `
      .fx-shake-violent {
        animation: fxShakeViolent 0.6s ease-out;
      }
      @keyframes fxShakeViolent {
        0%, 100% { transform: translate(0) rotate(0); }
        15% { transform: translate(-6px, -4px) rotate(-0.5deg); }
        30% { transform: translate(8px, 3px) rotate(0.5deg); }
        45% { transform: translate(-4px, 6px) rotate(-0.3deg); }
        60% { transform: translate(6px, -4px) rotate(0.3deg); }
        75% { transform: translate(-3px, 2px); }
        90% { transform: translate(2px, -1px); }
      }

      .fx-flash {
        animation: fxFlash 0.2s ease-out;
      }
      @keyframes fxFlash {
        0% { filter: brightness(3); }
        100% { filter: brightness(1); }
      }

      .fx-vignette::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        background: radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.7) 100%);
        z-index: 9999;
        animation: fxVignetteIn 0.5s ease-out;
      }
      @keyframes fxVignetteIn {
        0% { opacity: 0; }
        100% { opacity: 1; }
      }
    `
    document.head.appendChild(style)
  }

  trigger(effect: string, durationMs = 500) {
    this.container.classList.add(`fx-${effect}`)
    setTimeout(() => this.container.classList.remove(`fx-${effect}`), durationMs)
  }

  shakeViolent() { this.trigger('shake-violent', 600) }
  flash() { this.trigger('flash', 200) }
  vignette() { this.trigger('vignette', 2000) }
}
