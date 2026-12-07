import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, .interactive-hover'

export default function CustomCursor() {
  const [isHovered, setIsHovered] = useState(false)
  const [isHidden, setIsHidden] = useState(true)

  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)
  const springConfig = { damping: 30, stiffness: 300, mass: 0.5 }
  const cursorXSpring = useSpring(cursorX, springConfig)
  const cursorYSpring = useSpring(cursorY, springConfig)

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX - 16)
      cursorY.set(e.clientY - 16)
      setIsHidden(false)
    }
    // One delegated listener instead of binding every interactive element
    const onOver = (e: MouseEvent) => {
      const target = e.target as Element | null
      setIsHovered(!!target?.closest?.(INTERACTIVE))
    }
    const hide = () => setIsHidden(true)

    window.addEventListener('mousemove', moveCursor, { passive: true })
    document.addEventListener('mouseover', onOver, { passive: true })
    document.documentElement.addEventListener('mouseleave', hide)
    return () => {
      window.removeEventListener('mousemove', moveCursor)
      document.removeEventListener('mouseover', onOver)
      document.documentElement.removeEventListener('mouseleave', hide)
    }
  }, [cursorX, cursorY])

  if (isHidden) return null

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 rounded-full border pointer-events-none z-50 mix-blend-difference hidden md:block"
        style={{ x: cursorXSpring, y: cursorYSpring }}
        animate={{
          scale: isHovered ? 1.8 : 1,
          borderColor: isHovered ? '#06b6d4' : 'rgba(6, 182, 212, 0.6)',
          backgroundColor: isHovered ? 'rgba(6, 182, 212, 0.25)' : 'rgba(6, 182, 212, 0)',
        }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        className="fixed top-0 left-0 w-2.5 h-2.5 rounded-full pointer-events-none z-50 mix-blend-difference hidden md:block"
        style={{ x: cursorX, y: cursorY, translateX: 11, translateY: 11 }}
        animate={{ scale: isHovered ? 0.5 : 1, backgroundColor: isHovered ? '#06b6d4' : '#3b82f6' }}
        transition={{ duration: 0.15 }}
      />
    </>
  )
}
