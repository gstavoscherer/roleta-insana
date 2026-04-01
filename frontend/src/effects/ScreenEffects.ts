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

      .fx-earthquake {
        animation: fxEarthquake 0.15s infinite;
      }
      @keyframes fxEarthquake {
        0% { transform: translate(0, 0) rotate(0); }
        25% { transform: translate(-8px, 5px) rotate(-0.8deg); }
        50% { transform: translate(6px, -8px) rotate(0.6deg); }
        75% { transform: translate(-10px, -3px) rotate(-0.4deg); }
        100% { transform: translate(8px, 6px) rotate(0.8deg); }
      }

      .fx-blackout::before {
        content: '';
        position: fixed;
        inset: 0;
        background: black;
        z-index: 9998;
        pointer-events: none;
        animation: fxBlackout 1.5s ease-in-out;
      }
      @keyframes fxBlackout {
        0% { opacity: 0; }
        30% { opacity: 1; }
        60% { opacity: 1; }
        100% { opacity: 0; }
      }

      .fx-lightning::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9999;
        animation: fxLightning 0.3s ease-out;
      }
      @keyframes fxLightning {
        0% { background: rgba(180, 200, 255, 0.9); }
        20% { background: rgba(180, 200, 255, 0); }
        40% { background: rgba(180, 200, 255, 0.6); }
        60% { background: rgba(180, 200, 255, 0); }
        80% { background: rgba(120, 150, 255, 0.3); }
        100% { background: transparent; }
      }

      .fx-chromatic {
        animation: fxChromatic 0.4s ease-out;
      }
      @keyframes fxChromatic {
        0% { filter: none; text-shadow: -3px 0 red, 3px 0 cyan; }
        50% { filter: hue-rotate(90deg); }
        100% { filter: none; }
      }

      .fx-zoom-pulse {
        animation: fxZoomPulse 0.5s ease-out;
      }
      @keyframes fxZoomPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.03); }
        100% { transform: scale(1); }
      }

      .fx-red-pulse::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9998;
        animation: fxRedPulse 0.8s ease-out;
      }
      @keyframes fxRedPulse {
        0% { background: radial-gradient(ellipse at center, rgba(255,0,68,0.4) 0%, transparent 70%); }
        100% { background: radial-gradient(ellipse at center, rgba(255,0,68,0) 0%, transparent 70%); }
      }

      .fx-glitch {
        animation: fxGlitch 0.3s steps(4) 3;
      }
      @keyframes fxGlitch {
        0% { clip-path: inset(20% 0 60% 0); transform: translate(-4px, 2px); }
        25% { clip-path: inset(60% 0 10% 0); transform: translate(4px, -2px); }
        50% { clip-path: inset(40% 0 30% 0); transform: translate(-2px, 4px); }
        75% { clip-path: inset(10% 0 70% 0); transform: translate(2px, -4px); }
        100% { clip-path: none; transform: none; }
      }

      .fx-invert-flash {
        animation: fxInvertFlash 0.25s ease-out;
      }
      @keyframes fxInvertFlash {
        0% { filter: invert(1) hue-rotate(180deg); }
        100% { filter: none; }
      }

      .fx-speed-lines::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9997;
        background: repeating-linear-gradient(
          90deg,
          transparent 0px,
          transparent 40px,
          rgba(255,255,255,0.03) 40px,
          rgba(255,255,255,0.03) 42px
        );
        animation: fxSpeedLines 0.1s linear infinite;
      }
      @keyframes fxSpeedLines {
        0% { transform: translateX(0); }
        100% { transform: translateX(42px); }
      }

      .fx-drunk {
        animation: fxDrunk 0.8s ease-in-out infinite;
      }
      @keyframes fxDrunk {
        0% { transform: rotate(0deg) translate(0, 0); }
        25% { transform: rotate(2deg) translate(5px, -3px); }
        50% { transform: rotate(0deg) translate(0, 0); }
        75% { transform: rotate(-2deg) translate(-5px, 3px); }
        100% { transform: rotate(0deg) translate(0, 0); }
      }

      .fx-slow-mo {
        filter: blur(1px);
        transition: all 2s ease-in-out;
      }

      .fx-neon-strobe {
        animation: fxNeonStrobe 0.15s ease-in-out 4;
      }
      @keyframes fxNeonStrobe {
        0% { filter: brightness(1); }
        50% { filter: brightness(3); }
        100% { filter: brightness(1); }
      }

      .fx-heartbeat-throb::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9999;
        animation: fxHeartbeatThrob 0.6s ease-in-out infinite;
      }
      @keyframes fxHeartbeatThrob {
        0% { background: radial-gradient(ellipse at center, transparent 40%, rgba(180,0,0,0) 100%); }
        50% { background: radial-gradient(ellipse at center, transparent 20%, rgba(180,0,0,0.5) 100%); }
        100% { background: radial-gradient(ellipse at center, transparent 40%, rgba(180,0,0,0) 100%); }
      }

      .fx-glitch-world {
        animation: fxGlitchWorld 0.2s steps(6) infinite;
      }
      @keyframes fxGlitchWorld {
        0% { clip-path: inset(10% 0 80% 0); filter: hue-rotate(0deg); transform: translate(-3px, 1px); }
        16% { clip-path: inset(70% 0 5% 0); filter: hue-rotate(60deg); transform: translate(3px, -2px); }
        33% { clip-path: inset(30% 0 50% 0); filter: hue-rotate(120deg); transform: translate(-2px, 3px); }
        50% { clip-path: inset(50% 0 20% 0); filter: hue-rotate(180deg); transform: translate(4px, -1px); }
        66% { clip-path: inset(5% 0 60% 0); filter: hue-rotate(240deg); transform: translate(-4px, 2px); }
        83% { clip-path: inset(80% 0 10% 0); filter: hue-rotate(300deg); transform: translate(2px, -3px); }
        100% { clip-path: none; filter: hue-rotate(360deg); transform: none; }
      }

      .fx-disco {
        animation: fxDisco 2s linear infinite;
      }
      @keyframes fxDisco {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
      }

      .fx-frozen::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9999;
        background: linear-gradient(
          135deg,
          rgba(100, 150, 255, 0.15) 0%,
          rgba(150, 200, 255, 0.1) 50%,
          rgba(80, 130, 240, 0.15) 100%
        );
      }

      .fx-nuclear-flash {
        animation: fxNuclearFlash 1s ease-out;
      }
      @keyframes fxNuclearFlash {
        0% { filter: brightness(10) saturate(0); background-color: rgba(255,255,255,0.9); }
        30% { filter: brightness(5) saturate(1.5); background-color: rgba(255,140,0,0.6); }
        60% { filter: brightness(2) saturate(1.2); background-color: rgba(255,100,0,0.3); }
        100% { filter: brightness(1) saturate(1); background-color: transparent; }
      }

      /* === WAVE 3 CSS EFFECTS === */

      .fx-pixelate {
        image-rendering: pixelated;
        filter: contrast(1.2);
      }

      .fx-acid {
        animation: fxAcid 0.5s linear infinite;
      }
      @keyframes fxAcid {
        0% { filter: hue-rotate(0deg) saturate(3) contrast(1.3); }
        50% { filter: hue-rotate(180deg) saturate(4) contrast(1.5); }
        100% { filter: hue-rotate(360deg) saturate(3) contrast(1.3); }
      }

      .fx-crt::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9999;
        background: repeating-linear-gradient(
          0deg,
          rgba(0, 0, 0, 0.15) 0px,
          rgba(0, 0, 0, 0.15) 1px,
          transparent 1px,
          transparent 3px
        );
        animation: fxCrtFlicker 0.05s infinite;
      }
      @keyframes fxCrtFlicker {
        0% { opacity: 0.9; }
        50% { opacity: 1; }
        100% { opacity: 0.9; }
      }

      .fx-vertigo {
        animation: fxVertigo 0.4s ease-in-out infinite;
      }
      @keyframes fxVertigo {
        0% { transform: scale(1) rotate(0deg); }
        25% { transform: scale(1.04) rotate(0.5deg); }
        50% { transform: scale(0.97) rotate(-0.3deg); }
        75% { transform: scale(1.02) rotate(0.2deg); }
        100% { transform: scale(1) rotate(0deg); }
      }

      .fx-negative {
        filter: invert(1);
      }

      .fx-aurora::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9998;
        animation: fxAurora 3s linear infinite;
        opacity: 0.3;
      }
      @keyframes fxAurora {
        0% { background: linear-gradient(45deg, rgba(0,255,100,0.3), rgba(0,100,255,0.3), rgba(200,0,255,0.3)); }
        33% { background: linear-gradient(135deg, rgba(0,100,255,0.3), rgba(200,0,255,0.3), rgba(0,255,100,0.3)); }
        66% { background: linear-gradient(225deg, rgba(200,0,255,0.3), rgba(0,255,100,0.3), rgba(0,100,255,0.3)); }
        100% { background: linear-gradient(45deg, rgba(0,255,100,0.3), rgba(0,100,255,0.3), rgba(200,0,255,0.3)); }
      }

      .fx-underwater::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9998;
        background: radial-gradient(ellipse at center, rgba(0,80,160,0.2) 0%, rgba(0,40,100,0.4) 100%);
        animation: fxUnderwaterWave 2s ease-in-out infinite;
      }
      @keyframes fxUnderwaterWave {
        0% { transform: translateY(0); }
        50% { transform: translateY(5px); }
        100% { transform: translateY(0); }
      }

      .fx-demon::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9998;
        background: radial-gradient(ellipse at center, rgba(200,0,0,0.2) 0%, rgba(80,0,0,0.5) 100%);
        animation: fxDemonPulse 0.5s ease-in-out infinite;
      }
      @keyframes fxDemonPulse {
        0%, 100% { opacity: 0.7; }
        50% { opacity: 1; }
      }

      .fx-portal::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9998;
        background: radial-gradient(ellipse at center, rgba(150,0,255,0.3) 0%, transparent 60%);
        animation: fxPortalSpin 1s linear infinite;
      }
      @keyframes fxPortalSpin {
        0% { transform: rotate(0deg) scale(1); }
        50% { transform: rotate(180deg) scale(1.1); }
        100% { transform: rotate(360deg) scale(1); }
      }

      .fx-glitch-3d {
        animation: fxGlitch3D 0.15s ease-in-out infinite;
      }
      @keyframes fxGlitch3D {
        0% { text-shadow: -3px 0 red, 3px 0 cyan; transform: translate(0); }
        25% { text-shadow: 3px 0 red, -3px 0 cyan; transform: translate(-2px, 1px); }
        50% { text-shadow: -2px 1px red, 2px -1px cyan; transform: translate(2px, -1px); }
        75% { text-shadow: 2px -1px red, -2px 1px cyan; transform: translate(-1px, 2px); }
        100% { text-shadow: -3px 0 red, 3px 0 cyan; transform: translate(0); }
      }

      .fx-warp {
        animation: fxWarp 0.6s ease-in-out infinite;
      }
      @keyframes fxWarp {
        0% { transform: perspective(600px) rotateY(0deg); }
        25% { transform: perspective(600px) rotateY(3deg); }
        50% { transform: perspective(600px) rotateY(0deg); }
        75% { transform: perspective(600px) rotateY(-3deg); }
        100% { transform: perspective(600px) rotateY(0deg); }
      }

      .fx-blindfold::after {
        content: '';
        position: fixed;
        left: 0; right: 0;
        top: 30%; bottom: 30%;
        pointer-events: none;
        z-index: 9999;
        background: rgba(0,0,0,0.92);
        animation: fxBlindfoldIn 0.5s ease-out;
      }
      @keyframes fxBlindfoldIn {
        0% { opacity: 0; }
        100% { opacity: 1; }
      }

      .fx-eclipse::after {
        content: '';
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9998;
        background: radial-gradient(circle at center, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.95) 15%, rgba(255,140,0,0.4) 18%, transparent 35%);
      }

      .fx-mirror {
        transform: scaleX(-1);
      }

      .fx-shatter {
        animation: fxShatter 0.8s ease-out;
      }
      @keyframes fxShatter {
        0% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
        20% { clip-path: polygon(5% 3%, 95% 5%, 97% 95%, 3% 97%); }
        40% { clip-path: polygon(10% 8%, 92% 2%, 95% 90%, 5% 95%); }
        60% { clip-path: polygon(3% 5%, 98% 8%, 93% 98%, 8% 92%); }
        100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
      }

      .fx-time-bomb::before {
        content: '💣';
        position: fixed;
        top: 10%; left: 50%;
        transform: translateX(-50%);
        font-size: 4rem;
        pointer-events: none;
        z-index: 9999;
        animation: fxTimeBombPulse 0.5s ease-in-out infinite;
      }
      @keyframes fxTimeBombPulse {
        0%, 100% { transform: translateX(-50%) scale(1); }
        50% { transform: translateX(-50%) scale(1.3); }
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
  earthquake(durationMs = 3000) { this.trigger('earthquake', durationMs) }
  blackout() { this.trigger('blackout', 1500) }
  lightning() { this.trigger('lightning', 300) }
  chromatic() { this.trigger('chromatic', 400) }
  zoomPulse() { this.trigger('zoom-pulse', 500) }
  redPulse() { this.trigger('red-pulse', 800) }
  glitch() { this.trigger('glitch', 900) }
  invertFlash() { this.trigger('invert-flash', 250) }
  speedLines(durationMs = 2000) { this.trigger('speed-lines', durationMs) }

  drunk(durationMs = 4000) { this.trigger('drunk', durationMs) }
  slowMo(durationMs = 3000) { this.trigger('slow-mo', durationMs) }
  neonStrobe() { this.trigger('neon-strobe', 600) }
  heartbeatThrob(durationMs = 3000) { this.trigger('heartbeat-throb', durationMs) }
  glitchWorld(durationMs = 3000) { this.trigger('glitch-world', durationMs) }
  disco(durationMs = 4000) { this.trigger('disco', durationMs) }
  frozen(durationMs = 3000) { this.trigger('frozen', durationMs) }
  nuclearFlash() { this.trigger('nuclear-flash', 1000) }

  // Wave 3
  pixelate(durationMs = 3000) { this.trigger('pixelate', durationMs) }
  acid(durationMs = 3000) { this.trigger('acid', durationMs) }
  crt(durationMs = 4000) { this.trigger('crt', durationMs) }
  vertigo(durationMs = 3000) { this.trigger('vertigo', durationMs) }
  negative(durationMs = 2000) { this.trigger('negative', durationMs) }
  aurora(durationMs = 4000) { this.trigger('aurora', durationMs) }
  underwater(durationMs = 4000) { this.trigger('underwater', durationMs) }
  demon(durationMs = 4000) { this.trigger('demon', durationMs) }
  portal(durationMs = 3000) { this.trigger('portal', durationMs) }
  glitch3D(durationMs = 3000) { this.trigger('glitch-3d', durationMs) }
  warp(durationMs = 3000) { this.trigger('warp', durationMs) }
  blindfold(durationMs = 3000) { this.trigger('blindfold', durationMs) }
  eclipse(durationMs = 3000) { this.trigger('eclipse', durationMs) }
  mirror(durationMs = 2000) { this.trigger('mirror', durationMs) }
  shatter() { this.trigger('shatter', 800) }
  timeBomb(durationMs = 4000) { this.trigger('time-bomb', durationMs) }
}
