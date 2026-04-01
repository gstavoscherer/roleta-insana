// frontend/src/components/SpinButton.tsx
import { motion } from 'framer-motion'

interface Props {
  onClick: () => void
  disabled: boolean
  spinning: boolean
}

export default function SpinButton({ onClick, disabled, spinning }: Props) {
  if (spinning) return null

  return (
    <motion.button
      className="spin-btn"
      onClick={onClick}
      disabled={disabled}
      animate={{
        scale: [1, 1.05, 1, 0.98, 1],
        rotate: [0, -1, 1, -0.5, 0],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      whileHover={{
        scale: 1.1,
        boxShadow: '0 0 60px rgba(255, 0, 68, 0.8)',
      }}
      whileTap={{ scale: 0.9 }}
    >
      GIRAR
    </motion.button>
  )
}
