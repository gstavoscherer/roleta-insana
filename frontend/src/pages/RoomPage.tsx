// frontend/src/pages/RoomPage.tsx
import { useParams } from 'react-router-dom'
import { useRoom } from '../hooks/useRoom'
import WheelCanvas from '../canvas/WheelCanvas'
import NameInput from '../components/NameInput'
import SpinButton from '../components/SpinButton'
import SpectatorCount from '../components/SpectatorCount'
import RoomConfig from '../components/RoomConfig'

export default function RoomPage() {
  const { code } = useParams<{ code: string }>()
  const { state, spinData, spinning, connected, actions, onSpinComplete } = useRoom(code)

  if (!connected || !state) {
    return (
      <div className="room-loading">
        <p className="loading-text">Conectando...</p>
      </div>
    )
  }

  const isOwner = state.is_owner
  const canSpin = isOwner && state.names.length >= 2 && !spinning

  return (
    <div className="room">
      <div className="room-header">
        <span className="room-code">SALA: {code}</span>
        <SpectatorCount count={state.spectator_count} />
      </div>

      <div className="room-body">
        {isOwner && (
          <div className="room-sidebar">
            <NameInput names={state.names} removed={state.removed} actions={actions} />
            <RoomConfig removeOnPick={state.config.remove_on_pick} actions={actions} />
          </div>
        )}

        <div className="room-main">
          <WheelCanvas names={state.names} spinData={spinData} onSpinComplete={onSpinComplete} />
          {isOwner && (
            <SpinButton
              onClick={actions.spin}
              disabled={!canSpin}
              spinning={spinning}
            />
          )}
        </div>
      </div>

      {!isOwner && (
        <div className="spectator-badge">ESPECTADOR</div>
      )}
    </div>
  )
}
