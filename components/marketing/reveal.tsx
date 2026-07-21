'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils/cn'

type RevealTag = 'div' | 'section' | 'article' | 'li'

type RevealProps = {
  children: React.ReactNode
  className?: string
  /** Stagger index for sibling cards */
  delay?: number
  variant?: 'up' | 'scale'
  as?: RevealTag
}

export function Reveal({
  children,
  className,
  delay = 0,
  variant = 'up',
  as = 'div',
}: RevealProps) {
  const reduceMotion = useReducedMotion()
  const Tag = motion[as]

  const initial =
    variant === 'scale' ? { opacity: 0, scale: 0.96 } : { opacity: 0, y: 28 }
  const animate =
    variant === 'scale' ? { opacity: 1, scale: 1 } : { opacity: 1, y: 0 }

  if (reduceMotion) {
    return <Tag className={cn(className)}>{children}</Tag>
  }

  return (
    <Tag
      className={cn(className)}
      initial={initial}
      whileInView={animate}
      viewport={{ once: true, amount: 0.12, margin: '0px 0px -8% 0px' }}
      transition={{
        duration: variant === 'scale' ? 0.65 : 0.7,
        delay: delay * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}>
      {children}
    </Tag>
  )
}

/** Gentle floating chip / badge for hero accents */
export function Float({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
      transition={{
        duration: 5 + delay * 0.5,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}>
      {children}
    </motion.div>
  )
}
