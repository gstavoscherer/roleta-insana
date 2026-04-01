// frontend/src/types/messages.ts

export interface RoomConfig {
  remove_on_pick: boolean
}

export interface RoomState {
  names: string[]
  removed: string[]
  config: RoomConfig
  spectator_count: number
  spin_count: number
  is_owner: boolean
}

export interface FakeStop {
  angle: number
  duration: number
  reverse: boolean
}

export interface SpinEffects {
  fake_stops: FakeStop[]
  wheel_break: boolean
  combo: number        // 0=none, 2=AGAIN, 3=TRILOGY
  final_round: boolean
  anime_duel: boolean
  owner_picked: boolean
  extra_fake: boolean
  lightning: boolean
  golden_spin: boolean
  blackout: boolean
  earthquake: boolean
  speed_demon: boolean
  spotlight: boolean
  matrix_rain: boolean
  chaos: boolean
  reverse_fake: boolean
  double_take: boolean
  // wave 2
  drunk: boolean
  slow_mo: boolean
  neon_rave: boolean
  rainbow: boolean
  tornado: boolean
  heartbeat_mode: boolean
  sniper: boolean
  countdown: boolean
  fireball: boolean
  frozen: boolean
  glitch_world: boolean
  jackpot_mode: boolean
  nuclear: boolean
  confetti_rain: boolean
  phantom: boolean
  laser_show: boolean
  tsunami: boolean
  volcanic: boolean
  disco: boolean
  x_ray: boolean
  // wave 3
  pixelate: boolean
  starfield: boolean
  hologram: boolean
  acid: boolean
  snow: boolean
  rainstorm: boolean
  aurora: boolean
  pulse_ring: boolean
  vertigo: boolean
  infrared: boolean
  negative: boolean
  fireflies: boolean
  sandstorm: boolean
  underwater: boolean
  portal: boolean
  electric: boolean
  crt: boolean
  demon_mode: boolean
  celebration: boolean
  glitch_3d: boolean
  eclipse: boolean
  magnetic: boolean
  shatter: boolean
  warp: boolean
  blindfold: boolean
  heartbreak: boolean
  flames: boolean
  time_bomb: boolean
  mirror: boolean
}

export interface SpinStart {
  duration_ms: number
  final_angle: number
  winner: string
  winner_idx: number
  effects: SpinEffects
}

export interface SpinResult {
  winner: string
  spin_count: number
}

export interface SpectatorCount {
  count: number
}

export interface WSMessage<T = unknown> {
  type: string
  payload: T
}

// Client -> Server
export interface AddNamePayload {
  name: string
}

export interface RemoveNamePayload {
  name: string
}

export interface ToggleConfigPayload {
  remove_on_pick: boolean
}

export interface ReactionPayload {
  emoji: string
}
