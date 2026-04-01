import { useParams } from 'react-router-dom'
import { useRoom } from '../hooks/useRoom'
import WheelCanvas from '../canvas/WheelCanvas'
import NameInput from '../components/NameInput'
import SpinButton from '../components/SpinButton'
import SpectatorCount from '../components/SpectatorCount'
import RoomConfig from '../components/RoomConfig'
import ReactionPicker from '../components/ReactionPicker'
import FloatingReactions from '../components/FloatingReactions'

export default function RoomPage() {
  const { code } = useParams<{ code: string }>()
  const { state, spinData, spinning, connected, actions, reactions, onSpinComplete } = useRoom(code)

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

      {/* Canvas takes full screen */}
      <div className="room-canvas-area">
        <WheelCanvas names={state.names} spinData={spinData} onSpinComplete={onSpinComplete} />
      </div>

      {/* Floating emoji reactions */}
      <FloatingReactions reactions={reactions} />

      {/* Sidebar overlay */}
      {isOwner && (
        <div className="room-sidebar">
          <NameInput names={state.names} removed={state.removed} actions={actions} />
          <RoomConfig removeOnPick={state.config.remove_on_pick} actions={actions} />
        </div>
      )}

      {/* Reaction picker — bottom right, everyone can use */}
      <ReactionPicker actions={actions} />

      {/* Spin buttons */}
      {isOwner && (
        <div className="spin-btn-wrap">
          <SpinButton onClick={actions.spin} disabled={!canSpin} spinning={spinning} />
          <button
            className="chaos-btn"
            onClick={actions.spinChaos}
            disabled={!canSpin}
          >
            CHAOS
          </button>
        </div>
      )}

      {!isOwner && (
        <div className="spectator-badge">ESPECTADOR</div>
      )}
    </div>
  )
}
