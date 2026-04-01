// frontend/src/pages/RoomPage.tsx
import { useParams } from 'react-router-dom'
import { useRoom } from '../hooks/useRoom'
import NameInput from '../components/NameInput'
import SpinButton from '../components/SpinButton'
import SpectatorCount from '../components/SpectatorCount'
import RoomConfig from '../components/RoomConfig'

export default function RoomPage() {
  const { code } = useParams<{ code: string }>()
  const { state, spinData: _spinData, spinning, connected, actions, onSpinComplete: _onSpinComplete } = useRoom(code)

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
          {/* WheelCanvas will be added in Task 10 */}
          <div className="wheel-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed rgba(255,0,68,0.3)' }}>
            <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>WHEEL CANVAS (Task 10)</span>
          </div>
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
