export type ShapeName = 'sphere' | 'wave' | 'bars' | 'galaxy' | 'knot' | 'helix' | 'text' | 'mono';

/** Shapes the zen playground offers. */
export const ZEN_SHAPES = ['galaxy', 'sphere', 'knot', 'helix', 'wave', 'bars', 'mono'] as const;
export type ZenShape = (typeof ZEN_SHAPES)[number];
export const isZenShape = (s: unknown): s is ZenShape => ZEN_SHAPES.includes(s as ZenShape);

/** Wind direction (x, y), strength s (0..1) and weather mood (0..1 each). */
export interface WeatherFx {
  x?: number;
  y?: number;
  s?: number;
  rain?: number;
  snow?: number;
  warm?: number;
  night?: number;
}

export interface ParticleEngine {
  /** Renders a frame; `act` is the section in view. */
  tick(now: number, act: string): void;
  /** Sets the word the contact section spells out. */
  setText(word: string): void;
  /** Enters zen mode with a shape, or leaves it with null. */
  zen(name: ZenShape | null): void;
  drag(dx: number, dy: number): void;
  zoom(factor: number): void;
  /** A burst of extra spin. */
  kick(v: number): void;
  weather(o: WeatherFx): void;
  /** A shockwave from a point in normalised device coordinates. */
  burst(x: number, y: number): void;
}
