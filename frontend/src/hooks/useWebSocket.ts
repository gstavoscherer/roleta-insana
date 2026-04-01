// frontend/src/hooks/useWebSocket.ts
import { useEffect, useRef, useCallback, useState } from 'react'
import type { WSMessage } from '../types/messages'

type MessageHandler = (msg: WSMessage) => void

export function useWebSocket(url: string | null, onMessage: MessageHandler) {
  const wsRef = useRef<WebSocket | null>(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!url) return

    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => setConnected(true)
    ws.onclose = () => setConnected(false)
    ws.onerror = () => setConnected(false)

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data as string) as WSMessage
      onMessage(msg)
    }

    return () => {
      ws.close()
      wsRef.current = null
      setConnected(false)
    }
  }, [url]) // onMessage intentionally excluded — use ref pattern if needed

  const send = useCallback((type: string, payload: unknown = {}) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }))
    }
  }, [])

  return { send, connected }
}
