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
      .fx-shake { animation: fxShake 0.5s ease-out; }
      @keyframes fxShake {
        0%, 100% { transform: translate(0); }
        10% { transform: translate(-10px, -8px); }
        20% { transform: translate(12px, 6px); }
        30% { transform: translate(-8px, 10px); }
        40% { transform: translate(10px, -6px); }
        50% { transform: translate(-12px, 4px); }
        60% { transform: translate(8px, -10px); }
        70% { transform: translate(-6px, 8px); }
        80% { transform: translate(10px, -4px); }
        90% { transform: translate(-4px, 6px); }
      }
      .fx-shake-violent { animation: fxShakeViolent 0.8s ease-out; }
      @keyframes fxShakeViolent {
        0%, 100% { transform: translate(0) rotate(0); }
        10% { transform: translate(-20px, -15px) rotate(-2deg); }
        20% { transform: translate(25px, 10px) rotate(3deg); }
        30% { transform: translate(-15px, 20px) rotate(-1deg); }
        40% { transform: translate(20px, -15px) rotate(2deg); }
        50% { transform: translate(-25px, 8px) rotate(-3deg); }
        60% { transform: translate(15px, -20px) rotate(1deg); }
        70% { transform: translate(-10px, 15px) rotate(-2deg); }
        80% { transform: translate(20px, -8px) rotate(2deg); }
      }
      .fx-flash { animation: fxFlash 0.15s; pointer-events: none; }
      @keyframes fxFlash { 0% { filter: brightness(10); } 100% { filter: brightness(1); } }
      .fx-strobe { animation: fxStrobe 0.4s; }
      @keyframes fxStrobe { 0% { filter: brightness(10); } 25% { filter: brightness(1); } 50% { filter: brightness(10); } 75% { filter: brightness(1); } 100% { filter: brightness(10); } }
      .fx-blackout { animation: fxBlackout 0.3s; }
      @keyframes fxBlackout { 0%, 100% { opacity: 1; } 20%, 80% { opacity: 0; } }
      .fx-chromatic { animation: fxChromatic 0.5s ease-out; }
      @keyframes fxChromatic { 0% { filter: none; } 25% { filter: drop-shadow(3px 0 0 rgba(255,0,0,0.5)) drop-shadow(-3px 0 0 rgba(0,0,255,0.5)); } 50% { filter: drop-shadow(5px 0 0 rgba(255,0,0,0.7)) drop-shadow(-5px 0 0 rgba(0,0,255,0.7)); } 100% { filter: none; } }
      .fx-glitch { animation: fxGlitch 0.3s steps(4); }
      @keyframes fxGlitch { 0% { clip-path: inset(20% 0 60% 0); transform: translate(-5px); } 25% { clip-path: inset(60% 0 10% 0); transform: translate(5px); } 50% { clip-path: inset(30% 0 40% 0); transform: translate(-3px); } 75% { clip-path: inset(80% 0 5% 0); transform: translate(3px); } 100% { clip-path: none; transform: none; } }
      .fx-vhs { animation: fxVhs 0.15s steps(2); }
      @keyframes fxVhs { 0% { transform: translateX(-2px); filter: saturate(2) hue-rotate(10deg); } 50% { transform: translateX(2px); filter: saturate(0.5) hue-rotate(-10deg); } 100% { transform: none; filter: none; } }
      .fx-tv-off { animation: fxTvOff 0.3s forwards; }
      @keyframes fxTvOff { 0% { transform: scaleY(1) scaleX(1); filter: brightness(1); } 60% { transform: scaleY(0.005) scaleX(1); filter: brightness(3); } 100% { transform: scaleY(0) scaleX(0); filter: brightness(0); } }
      .fx-tv-on { animation: fxTvOn 0.3s forwards; }
      @keyframes fxTvOn { 0% { transform: scaleY(0) scaleX(0); filter: brightness(0); } 40% { transform: scaleY(0.005) scaleX(1); filter: brightness(3); } 100% { transform: scaleY(1) scaleX(1); filter: brightness(1); } }
      .fx-spin-container { animation: fxSpinContainer 2s ease-in-out; }
      @keyframes fxSpinContainer { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(3deg); } }
      .fx-vignette::after { content: ''; position: fixed; inset: 0; pointer-events: none; background: radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.8) 100%); z-index: 9999; }
      .fx-red-pulse { animation: fxRedPulse 0.5s; }
      @keyframes fxRedPulse { 0%, 100% { background-color: transparent; } 50% { background-color: rgba(255, 0, 0, 0.15); } }
      .fx-bass-drop::after { content: ''; position: fixed; top: 50%; left: 50%; width: 0; height: 0; border-radius: 50%; border: 3px solid rgba(255, 0, 68, 0.6); animation: fxBassDrop 0.8s ease-out forwards; pointer-events: none; z-index: 9998; transform: translate(-50%, -50%); }
      @keyframes fxBassDrop { 0% { width: 0; height: 0; opacity: 1; } 100% { width: 200vw; height: 200vw; opacity: 0; } }
    `
    document.head.appendChild(style)
  }

  trigger(effect: string, durationMs = 500) {
    this.container.classList.add(`fx-${effect}`)
    setTimeout(() => this.container.classList.remove(`fx-${effect}`), durationMs)
  }

  shake() { this.trigger('shake', 500) }
  shakeViolent() { this.trigger('shake-violent', 800) }
  flash() { this.trigger('flash', 150) }
  strobe() { this.trigger('strobe', 400) }
  blackout(ms = 300) { this.trigger('blackout', ms) }
  chromatic() { this.trigger('chromatic', 500) }
  glitch() { this.trigger('glitch', 300) }
  vhs() { this.trigger('vhs', 150) }
  tvOff() { this.trigger('tv-off', 300) }
  tvOn() { this.trigger('tv-on', 300) }
  spinContainer() { this.trigger('spin-container', 2000) }
  vignette() { this.trigger('vignette', 3000) }
  redPulse() { this.trigger('red-pulse', 500) }
  bassDrop() { this.trigger('bass-drop', 800) }

  async sequence(steps: Array<{ effect: () => void; delay: number }>) {
    for (const step of steps) {
      await new Promise(resolve => setTimeout(resolve, step.delay))
      step.effect()
    }
  }
}
