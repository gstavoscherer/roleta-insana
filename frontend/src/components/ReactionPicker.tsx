import type { RoomActions } from '../hooks/useRoom'

const REACTIONS = ['🙏', '🖕', '😢', '🔥', '😱', '💀', '😂', '🎉']

interface Props {
  actions: RoomActions
}

export default function ReactionPicker({ actions }: Props) {
  return (
    <div className="reaction-picker">
      {REACTIONS.map(emoji => (
        <button
          key={emoji}
          className="reaction-btn"
          onClick={() => actions.react(emoji)}
        >
          {emoji}
        </button>
      ))}
    </div>
  )
}
