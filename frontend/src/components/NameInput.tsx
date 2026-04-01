// frontend/src/components/NameInput.tsx
import { useState } from 'react'
import type { RoomActions } from '../hooks/useRoom'

interface Props {
  names: string[]
  removed: string[]
  actions: RoomActions
}

export default function NameInput({ names, removed, actions }: Props) {
  const [input, setInput] = useState('')

  const handleAdd = () => {
    const name = input.trim()
    if (name) {
      actions.addName(name)
      setInput('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAdd()
  }

  return (
    <div className="name-input-panel">
      <div className="name-input-row">
        <input
          className="name-field"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Nome..."
          maxLength={30}
        />
        <button className="add-btn" onClick={handleAdd}>+</button>
      </div>
      <ul className="name-list">
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="name-item">
            <span>{name}</span>
            <button className="remove-btn" onClick={() => actions.removeName(name)}>x</button>
          </li>
        ))}
      </ul>
      {removed.length > 0 && (
        <div className="removed-section">
          <span className="removed-label">Eliminados: {removed.join(', ')}</span>
          <button className="reset-btn" onClick={actions.reset}>Restaurar</button>
        </div>
      )}
    </div>
  )
}
