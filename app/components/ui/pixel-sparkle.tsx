'use client'

import type { CSSProperties } from 'react'

interface PixelSparkleProps {
  size?: number
  color?: string
  className?: string
  style?: CSSProperties
}

/**
 * Shared 5x5 crisp-edge pixel sparkle SVG used for goal-hit bursts and brand accents.
 */
export function PixelSparkle({
  size = 10,
  color = '#84E83B',
  className,
  style
}: PixelSparkleProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 5 5"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ shapeRendering: 'crispEdges', ...style }}>
      <rect x="2" y="0" width="1" height="1" fill={color} />
      <rect x="2" y="1" width="1" height="1" fill={color} />
      <rect x="0" y="2" width="1" height="1" fill={color} />
      <rect x="1" y="2" width="1" height="1" fill={color} />
      <rect x="2" y="2" width="1" height="1" fill="#FFF3B0" />
      <rect x="3" y="2" width="1" height="1" fill={color} />
      <rect x="4" y="2" width="1" height="1" fill={color} />
      <rect x="2" y="3" width="1" height="1" fill={color} />
      <rect x="2" y="4" width="1" height="1" fill={color} />
    </svg>
  )
}
