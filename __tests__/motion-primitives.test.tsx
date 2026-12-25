import React from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FlipMetric } from '@/app/components/ui/flip-metric'
import { PixelSparkle } from '@/app/components/ui/pixel-sparkle'

describe('motion primitives', () => {
  it('FlipMetric toggles visibility classes and aria-hidden cleanly when flipped', () => {
    const { rerender } = render(
      <FlipMetric primary="148 / 155g" secondary="7g left · 95%" flipped={false} />
    )
    expect(screen.getByText('148 / 155g')).toHaveClass('opacity-100')
    expect(screen.getByText('7g left · 95%')).toHaveAttribute('aria-hidden', 'true')

    rerender(<FlipMetric primary="148 / 155g" secondary="7g left · 95%" flipped={true} />)
    expect(screen.getByText('148 / 155g')).toHaveClass('opacity-0')
    expect(screen.getByText('7g left · 95%')).toHaveAttribute('aria-hidden', 'false')
  })

  it('PixelSparkle renders a crisp-edge decorative 5x5 SVG', () => {
    const { container } = render(<PixelSparkle size={12} color="#84E83B" />)
    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('viewBox', '0 0 5 5')
    expect(svg).toHaveAttribute('width', '12')
  })
})
