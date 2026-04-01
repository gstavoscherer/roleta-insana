// frontend/src/components/SpectatorCount.tsx
interface Props {
  count: number
}

export default function SpectatorCount({ count }: Props) {
  return (
    <div className="spectator-count">
      <span className="spectator-dot" />
      <span>{count} assistindo</span>
    </div>
  )
}
