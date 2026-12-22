import { cn } from '@/lib/utils'

export interface PixelIconProps {
  className?: string
  width?: number
  height?: number
}

export type BoltPresetKey =
  | 'og'
  | 'tight-cut'
  | 'tight-cut-tapered'
  | 'custom-a'
  | 'custom-a-flush'
export type BoltPaletteKey = 'royal-azure' | 'balanced-cool' | 'punchy' | 'og-fire'

const BOLT_PALETTES: Record<
  BoltPaletteKey,
  { b1: string; b2: string; g: string; o: string; r: string }
> = {
  'royal-azure': { b1: '#2563EB', b2: '#3B82F6', g: '#5CD62B', o: '#FF7A00', r: '#FA4B21' },
  'balanced-cool': { b1: '#1D9BF0', b2: '#4CC9F0', g: '#5CD62B', o: '#FF7A00', r: '#FA4B21' },
  punchy: { b1: '#1FB6FF', b2: '#67D4FF', g: '#4BC92B', o: '#FF7A00', r: '#FA4B21' },
  'og-fire': { b1: '#FFB000', b2: '#FFB000', g: '#84E83B', o: '#FF7A00', r: '#FA4B21' }
}

const BOLT_PRESETS: Record<
  BoltPresetKey,
  {
    viewBox: string
    rects: ReadonlyArray<{ x: number; y: number; w: number; h: number; c: 'b1' | 'b2' | 'g' | 'o' | 'r' }>
  }
> = {
  /** 01 · Current Bolt (OG blocks) */
  og: {
    viewBox: '0 0 9 12',
    rects: [
      { x: 4, y: 0, w: 4, h: 2, c: 'b1' },
      { x: 3, y: 2, w: 3, h: 2, c: 'b2' },
      { x: 2, y: 4, w: 6, h: 2, c: 'g' },
      { x: 4, y: 6, w: 3, h: 2, c: 'o' },
      { x: 3, y: 8, w: 2, h: 2, c: 'r' },
      { x: 2, y: 10, w: 2, h: 2, c: 'r' }
    ]
  },
  /** 02 · Tighter Center Cut */
  'tight-cut': {
    viewBox: '0 0 9 12',
    rects: [
      { x: 4, y: 0, w: 4, h: 2, c: 'b1' },
      { x: 2, y: 2, w: 4, h: 2, c: 'b2' },
      { x: 1, y: 4, w: 6, h: 2, c: 'g' },
      { x: 4, y: 6, w: 4, h: 2, c: 'o' },
      { x: 3, y: 8, w: 3, h: 2, c: 'r' },
      { x: 1, y: 10, w: 3, h: 2, c: 'r' }
    ]
  },
  /** 02b · Tighter Center Cut with 2px tapered bottom tip */
  'tight-cut-tapered': {
    viewBox: '0 0 9 12',
    rects: [
      { x: 4, y: 0, w: 4, h: 2, c: 'b1' },
      { x: 2, y: 2, w: 4, h: 2, c: 'b2' },
      { x: 1, y: 4, w: 6, h: 2, c: 'g' },
      { x: 4, y: 6, w: 4, h: 2, c: 'o' },
      { x: 3, y: 8, w: 3, h: 2, c: 'r' },
      { x: 2, y: 10, w: 2, h: 2, c: 'r' }
    ]
  },
  /** 04 · Custom A (3→4→7→4→3→2 tapered flow) */
  'custom-a': {
    viewBox: '0 0 10 12',
    rects: [
      { x: 5, y: 0, w: 3, h: 2, c: 'b1' },
      { x: 3, y: 2, w: 4, h: 2, c: 'b2' },
      { x: 2, y: 4, w: 7, h: 2, c: 'g' },
      { x: 4, y: 6, w: 4, h: 2, c: 'o' },
      { x: 3, y: 8, w: 3, h: 2, c: 'r' },
      { x: 2, y: 10, w: 2, h: 2, c: 'r' }
    ]
  },
  /** 04b · Custom A · Flush Top (top blue aligned flush with green right edge) */
  'custom-a-flush': {
    viewBox: '0 0 10 12',
    rects: [
      { x: 5, y: 0, w: 4, h: 2, c: 'b1' },
      { x: 3, y: 2, w: 4, h: 2, c: 'b2' },
      { x: 2, y: 4, w: 7, h: 2, c: 'g' },
      { x: 4, y: 6, w: 4, h: 2, c: 'o' },
      { x: 3, y: 8, w: 3, h: 2, c: 'r' },
      { x: 2, y: 10, w: 2, h: 2, c: 'r' }
    ]
  }
}

const ACTIVE_BOLT_PRESET: BoltPresetKey = 'custom-a-flush' // 'og' | 'tight-cut' | 'tight-cut-tapered' | 'custom-a' | 'custom-a-flush'
const ACTIVE_BOLT_PALETTE: BoltPaletteKey = 'royal-azure' // 'royal-azure' | 'balanced-cool' | 'punchy' | 'og-fire'

/** Brand energy bolt (Gram logo & hero headline) */
export function PixelBoltIcon({ className, width = 14, height = 18 }: PixelIconProps) {
  const preset = BOLT_PRESETS[ACTIVE_BOLT_PRESET]
  const palette = BOLT_PALETTES[ACTIVE_BOLT_PALETTE]

  return (
    <svg
      width={width}
      height={height}
      viewBox={preset.viewBox}
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      {preset.rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={palette[r.c]} />
      ))}
    </svg>
  )
}

/** Calories / Streak flame (warm amber-orange) */
export function PixelFlameIcon({ className, width = 12, height = 13 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 11"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="4" y="0" width="2" height="2" fill="#FFB000" />
      <rect x="3" y="2" width="4" height="2" fill="#FF7A00" />
      <rect x="2" y="4" width="6" height="4" fill="#FA4B21" />
      <rect x="3" y="8" width="4" height="2" fill="#FA4B21" />
      <rect x="4" y="5" width="2" height="4" fill="#FFB000" />
      <rect x="4" y="8" width="2" height="2" fill="#FFF3B0" />
      <rect x="1" y="5" width="1" height="2" fill="#FF7A00" />
      <rect x="8" y="6" width="1" height="2" fill="#FF7A00" />
    </svg>
  )
}

/** Protein icon (sky-blue pixel drumstick) */
export function PixelProteinIcon({ className, width = 13, height = 13 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="4" y="1" width="4" height="4" fill="#38BDF8" />
      <rect x="3" y="2" width="6" height="3" fill="#38BDF8" />
      <rect x="5" y="2" width="2" height="1" fill="#BAE6FD" />
      <rect x="2" y="5" width="3" height="2" fill="#0284C7" />
      <rect x="1" y="7" width="2" height="2" fill="#E4E4E7" />
      <rect x="0" y="8" width="1" height="1" fill="#FFFFFF" />
    </svg>
  )
}

/** Carbs icon (vibrant green pixel grain/leaf stalk) */
export function PixelCarbIcon({ className, width = 13, height = 13 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="5" y="0" width="2" height="2" fill="#BEF264" />
      <rect x="3" y="2" width="2" height="2" fill="#84E83B" />
      <rect x="6" y="2" width="2" height="2" fill="#4CAF50" />
      <rect x="2" y="4" width="2" height="2" fill="#84E83B" />
      <rect x="5" y="4" width="2" height="2" fill="#BEF264" />
      <rect x="4" y="6" width="2" height="2" fill="#4CAF50" />
      <rect x="3" y="8" width="2" height="2" fill="#2E7D32" />
    </svg>
  )
}

/** Live Demo Play icon (stepped electric-lime play triangle) */
export function PixelPlayIcon({ className, width = 12, height = 12 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 9 9"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="1" y="0" width="2" height="9" fill="#84E83B" />
      <rect x="3" y="1" width="2" height="7" fill="#84E83B" />
      <rect x="5" y="2" width="2" height="5" fill="#BEF264" />
      <rect x="7" y="3" width="1" height="3" fill="#FFFFFF" />
      <rect x="8" y="4" width="1" height="1" fill="#FFFFFF" />
    </svg>
  )
}

/** Target bullseye (Daily Goals, Goal Hit, Targets Onboarding) */
export function PixelTargetIcon({ className, width = 13, height = 13 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 9 9"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="2" y="0" width="5" height="1" fill="#84E83B" />
      <rect x="2" y="8" width="5" height="1" fill="#84E83B" />
      <rect x="0" y="2" width="1" height="5" fill="#84E83B" />
      <rect x="8" y="2" width="1" height="5" fill="#84E83B" />
      <rect x="1" y="1" width="1" height="1" fill="#84E83B" />
      <rect x="7" y="1" width="1" height="1" fill="#84E83B" />
      <rect x="1" y="7" width="1" height="1" fill="#84E83B" />
      <rect x="7" y="7" width="1" height="1" fill="#84E83B" />
      <rect x="3" y="3" width="3" height="3" fill="#FFB000" />
      <rect x="4" y="4" width="1" height="1" fill="#FFFFFF" />
    </svg>
  )
}

/** Macro Coach sparkle (What fits right now?) */
export function PixelSparkleIcon({ className, width = 13, height = 13 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 9 9"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="4" y="0" width="1" height="9" fill="#84E83B" />
      <rect x="0" y="4" width="9" height="1" fill="#84E83B" />
      <rect x="3" y="3" width="3" height="3" fill="#FFB000" />
      <rect x="4" y="4" width="1" height="1" fill="#FFFFFF" />
      <rect x="1" y="1" width="1" height="1" fill="#38BDF8" />
      <rect x="7" y="7" width="1" height="1" fill="#38BDF8" />
    </svg>
  )
}

/** Kitchen / Body Scale (BMI pill, Targets Calculator, Portion Sheet) */
export function PixelScaleIcon({ className, width = 13, height = 13 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="1" y="1" width="8" height="8" fill="#52525B" />
      <rect x="2" y="2" width="6" height="3" fill="#18181B" />
      <rect x="4" y="2" width="2" height="2" fill="#38BDF8" />
      <rect x="3" y="6" width="4" height="1" fill="#84E83B" />
      <rect x="1" y="9" width="2" height="1" fill="#A1A1AA" />
      <rect x="7" y="9" width="2" height="1" fill="#A1A1AA" />
    </svg>
  )
}

/** Steaming Meal Bowl (Save Meal, Saved Meals empty state) */
export function PixelBowlIcon({
  className,
  width = 16,
  height = 15,
  animated = true
}: PixelIconProps & { animated?: boolean }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 11 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0 overflow-visible', className)}>
      <rect
        x="3"
        y="0"
        width="1"
        height="2"
        fill="#84E83B"
        className={animated ? 'animate-gram-steam-1' : undefined}
      />
      <rect
        x="5"
        y="1"
        width="1"
        height="2"
        fill="#FFB000"
        className={animated ? 'animate-gram-steam-2' : undefined}
      />
      <rect
        x="7"
        y="0"
        width="1"
        height="2"
        fill="#38BDF8"
        className={animated ? 'animate-gram-steam-3' : undefined}
      />
      <rect x="1" y="4" width="9" height="2" fill="#E4E4E7" />
      <rect x="2" y="6" width="7" height="2" fill="#A1A1AA" />
      <rect x="3" y="8" width="5" height="1" fill="#71717A" />
    </svg>
  )
}

/** Save Day disk icon (high contrast on green Save Day CTA) */
export function PixelSaveIcon({ className, width = 15, height = 15 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="1" y="1" width="7" height="1" fill="#052E16" />
      <rect x="1" y="2" width="8" height="7" fill="#052E16" />
      <rect x="3" y="1" width="4" height="3" fill="#FFFFFF" />
      <rect x="5" y="2" width="1" height="1" fill="#052E16" />
      <rect x="2" y="5" width="6" height="3" fill="#DCFCE7" />
      <rect x="3" y="6" width="4" height="1" fill="#16A34A" />
      <rect x="7" y="2" width="1" height="1" fill="#FFB000" />
    </svg>
  )
}

/** Demo Mode sandbox beaker/flask (warm orange-amber pixel icon) */
export function PixelDemoIcon({ className, width = 12, height = 12 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="3" y="0" width="4" height="1" fill="#FFF3B0" />
      <rect x="4" y="1" width="2" height="2" fill="#FFB000" />
      <rect x="3" y="3" width="4" height="2" fill="#FF9800" />
      <rect x="2" y="5" width="6" height="3" fill="#FF7A00" />
      <rect x="1" y="8" width="8" height="2" fill="#FA4B21" />
      <rect x="3" y="6" width="2" height="2" fill="#FFB000" />
      <rect x="6" y="7" width="1" height="1" fill="#FFF3B0" />
    </svg>
  )
}

/** Trophy (Best Streak & Top Protein Sources) */
export function PixelTrophyIcon({ className, width = 13, height = 13 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="2" y="1" width="6" height="4" fill="#FFB000" />
      <rect x="1" y="2" width="1" height="2" fill="#FF7A00" />
      <rect x="8" y="2" width="1" height="2" fill="#FF7A00" />
      <rect x="3" y="5" width="4" height="1" fill="#FF7A00" />
      <rect x="4" y="6" width="2" height="2" fill="#FFB000" />
      <rect x="2" y="8" width="6" height="1" fill="#84E83B" />
      <rect x="4" y="2" width="2" height="1" fill="#FFF3B0" />
    </svg>
  )
}

/** Equalizer Bars (Metric Trend animated chart icon) */
export function PixelBarsIcon({
  className,
  width = 16,
  height = 16,
  animated = false
}: PixelIconProps & { animated?: boolean }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect
        x="1"
        y="5"
        width="2"
        height="4"
        fill="#FFB000"
        className={animated ? 'animate-gram-bar-1' : undefined}
      />
      <rect
        x="4"
        y="3"
        width="2"
        height="6"
        fill="#38BDF8"
        className={animated ? 'animate-gram-bar-2' : undefined}
      />
      <rect
        x="7"
        y="1"
        width="2"
        height="8"
        fill="#84E83B"
        className={animated ? 'animate-gram-bar-3' : undefined}
      />
    </svg>
  )
}

/** Calendar (History page header & empty state) */
export function PixelCalendarIcon({ className, width = 16, height = 16 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="2" y="0" width="1" height="2" fill="#A1A1AA" />
      <rect x="7" y="0" width="1" height="2" fill="#A1A1AA" />
      <rect x="1" y="1" width="8" height="2" fill="#FA4B21" />
      <rect x="1" y="3" width="8" height="6" fill="#3F3F46" />
      <rect x="2" y="4" width="2" height="2" fill="#84E83B" />
      <rect x="5" y="4" width="2" height="2" fill="#84E83B" />
      <rect x="2" y="7" width="2" height="1" fill="#38BDF8" />
      <rect x="5" y="7" width="2" height="1" fill="#FFB000" />
    </svg>
  )
}

/** Account person avatar (Navbar account button) */
export function PixelUserIcon({ className, width = 15, height = 15 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="3" y="1" width="4" height="3" className="fill-zinc-700 dark:fill-zinc-200" />
      <rect x="4" y="1" width="2" height="1" className="fill-zinc-500 dark:fill-white" />
      <rect x="2" y="5" width="6" height="1" fill="#38BDF8" />
      <rect x="1" y="6" width="8" height="3" className="fill-zinc-700 dark:fill-zinc-200" />
      <rect x="4" y="6" width="2" height="1" fill="#84E83B" />
    </svg>
  )
}

/** Crescent moon + pixel stars (Navbar dark-mode icon) */
export function PixelMoonIcon({ className, width = 15, height = 15 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="3" y="1" width="3" height="1" fill="#BFDBFE" />
      <rect x="2" y="2" width="2" height="1" fill="#93C5FD" />
      <rect x="4" y="2" width="1" height="1" fill="#E0F2FE" />
      <rect x="1" y="3" width="2" height="4" fill="#60A5FA" />
      <rect x="3" y="3" width="1" height="4" fill="#E0F2FE" />
      <rect x="2" y="7" width="2" height="1" fill="#93C5FD" />
      <rect x="4" y="7" width="1" height="1" fill="#E0F2FE" />
      <rect x="3" y="8" width="3" height="1" fill="#60A5FA" />
      <rect x="7" y="2" width="1" height="1" fill="#E0F2FE" />
      <rect x="8" y="5" width="1" height="1" fill="#93C5FD" />
    </svg>
  )
}

/** Pixel sun (Navbar light-mode icon) */
export function PixelSunIcon({ className, width = 15, height = 15 }: PixelIconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 10 10"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges' }}
      className={cn('shrink-0', className)}>
      <rect x="4" y="0" width="2" height="1" fill="#FF7A00" />
      <rect x="4" y="9" width="2" height="1" fill="#FF7A00" />
      <rect x="0" y="4" width="1" height="2" fill="#FF7A00" />
      <rect x="9" y="4" width="1" height="2" fill="#FF7A00" />
      <rect x="1" y="1" width="1" height="1" fill="#FFB000" />
      <rect x="8" y="1" width="1" height="1" fill="#FFB000" />
      <rect x="1" y="8" width="1" height="1" fill="#FFB000" />
      <rect x="8" y="8" width="1" height="1" fill="#FFB000" />
      <rect x="3" y="3" width="4" height="4" fill="#FFB000" />
      <rect x="4" y="4" width="2" height="2" fill="#FFF3B0" />
    </svg>
  )
}
