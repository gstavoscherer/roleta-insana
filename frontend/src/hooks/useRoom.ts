import { useState, useCallback, useRef } from 'react'
import { useWebSocket } from './useWebSocket'
import type {
  RoomState, SpinStart, SpinResult, SpectatorCount, WSMessage, ReactionPayload,
} from '../types/messages'

export interface RoomActions {
  addName: (name: string) => void
  removeName: (name: string) => void
  spin: () => void
  spinChaos: () => void
  toggleRemoveOnPick: (value: boolean) => void
  reset: () => void
  react: (emoji: string) => void
}

export interface FloatingReaction {
  id: number
  emoji: string
  x: number // % from left
}

export function useRoom(code: string | undefined) {
  const [state, setState] = useState<RoomState | null>(null)
  const [spinData, setSpinData] = useState<SpinStart | null>(null)
  const [spinResult, setSpinResult] = useState<SpinResult | null>(null)
  const [spinning, setSpinning] = useState(false)
  const [reactions, setReactions] = useState<FloatingReaction[]>([])
  const reactionIdRef = useRef(0)

  const wsUrl = code
    ? `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/roleta/ws/${code}`
    : null

  const handleMessage = useCallback((msg: WSMessage) => {
    switch (msg.type) {
      case 'room_state':
        setState(msg.payload as RoomState)
        break
      case 'spin_start':
        setSpinData(msg.payload as SpinStart)
        setSpinResult(null)
        setSpinning(true)
        break
      case 'spin_result':
        setSpinResult(msg.payload as SpinResult)
        break
      case 'spectator_count':
        setState(prev => prev
          ? { ...prev, spectator_count: (msg.payload as SpectatorCount).count }
          : prev
        )
        break
      case 'reaction': {
        const payload = msg.payload as ReactionPayload
        const id = reactionIdRef.current++
        const x = 10 + Math.random() * 80 // 10-90% from left
        setReactions(prev => [...prev, { id, emoji: payload.emoji, x }])
        // Remove after animation
        setTimeout(() => {
          setReactions(prev => prev.filter(r => r.id !== id))
        }, 3000)
        break
      }
    }
  }, [])

  const { send, connected } = useWebSocket(wsUrl, handleMessage)

  const actions: RoomActions = {
    addName: (name: string) => send('add_name', { name }),
    removeName: (name: string) => send('remove_name', { name }),
    spin: () => send('spin'),
    spinChaos: () => send('spin_chaos'),
    toggleRemoveOnPick: (value: boolean) => send('toggle_config', { remove_on_pick: value }),
    reset: () => send('reset'),
    react: (emoji: string) => send('reaction', { emoji }),
  }

  const onSpinComplete = useCallback(() => {
    setSpinning(false)
    setSpinData(null)
  }, [])

  return { state, spinData, spinResult, spinning, connected, actions, reactions, onSpinComplete }
}
