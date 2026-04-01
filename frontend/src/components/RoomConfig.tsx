// frontend/src/components/RoomConfig.tsx
import type { RoomActions } from '../hooks/useRoom'

interface Props {
  removeOnPick: boolean
  actions: RoomActions
}

export default function RoomConfig({ removeOnPick, actions }: Props) {
  return (
    <label className="config-toggle">
      <input
        type="checkbox"
        checked={removeOnPick}
        onChange={e => actions.toggleRemoveOnPick(e.target.checked)}
      />
      <span>Remover sorteado</span>
    </label>
  )
}
