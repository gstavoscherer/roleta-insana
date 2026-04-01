import type { FloatingReaction } from '../hooks/useRoom'

interface Props {
  reactions: FloatingReaction[]
}

export default function FloatingReactions({ reactions }: Props) {
  return (
    <div className="floating-reactions">
      {reactions.map(r => (
        <span
          key={r.id}
          className="floating-emoji"
          style={{ left: `${r.x}%` }}
        >
          {r.emoji}
        </span>
      ))}
    </div>
  )
}
