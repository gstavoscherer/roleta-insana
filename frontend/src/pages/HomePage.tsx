// frontend/src/pages/HomePage.tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function HomePage() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const createRoom = async () => {
    setLoading(true)
    const res = await fetch('/roleta/api/rooms', { method: 'POST' })
    const { code } = await res.json()
    navigate(`/sala/${code}`)
  }

  return (
    <div className="home">
      <div className="home-content">
        <h1 className="home-title">ROLETA<br/><span className="accent">INSANA</span></h1>
        <p className="home-subtitle">A roleta mais dramática da internet</p>
        <button
          className="create-btn"
          onClick={createRoom}
          disabled={loading}
        >
          {loading ? 'CRIANDO...' : 'CRIAR SALA'}
        </button>
      </div>
    </div>
  )
}
