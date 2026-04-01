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
