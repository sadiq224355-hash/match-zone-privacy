import React, {createContext, useContext} from 'react';
import {Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';

export const C = {
  edge: '#03140E',
  center: '#0B3023',
  gold: '#F5C518',
  teal: '#2C7C61',
  white: '#FFFFFF',
};

export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const whip = Easing.bezier(0.8, 0, 0.15, 1);
export const inn = Easing.bezier(0.7, 0, 0.84, 0);
export const snap = Easing.bezier(0.3, 1.5, 0.5, 1);

/** Eased 0..1 progress of `t` (seconds) between a and b, clamped. */
export const p = (t: number, a: number, b: number, easing: (n: number) => number = inOut) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Decaying pulse, 1 at time `at`, gone after `len` seconds. */
export const hit = (t: number, at: number, len = 0.4) =>
  t < at ? 0 : Math.max(0, 1 - (t - at) / len) ** 2;

const Start = createContext(0);

/** Global film time in seconds, also inside a <Shot>. */
export const useT = () => {
  const {fps} = useVideoConfig();
  return useCurrentFrame() / fps + useContext(Start);
};

export const Shot: React.FC<{name: string; from: number; to: number; children: React.ReactNode}> = ({
  name, from, to, children,
}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence name={name} from={Math.round(from * fps)} durationInFrames={Math.round((to - from) * fps)}>
      <Start.Provider value={from}>{children}</Start.Provider>
    </Sequence>
  );
};

export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox="0 0 1920 1080" width={1920} height={1080}
    style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>{children}</svg>
);

/** Stroke with a layered glow; much cheaper than a blur filter. `draw` is 0..1. */
export const GlowPath: React.FC<{d: string; draw?: number; w?: number; color?: string; glow?: number; opacity?: number}> = ({
  d, draw = 1, w = 5, color = C.gold, glow = 1, opacity = 1,
}) => draw <= 0 ? null : (
  <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" opacity={opacity}>
    {[[9, 0.035], [6, 0.05], [3.6, 0.09], [2, 0.18]].map(([m, o]) => (
      <path key={m} d={d} strokeWidth={w * m} opacity={o * glow} pathLength={1} strokeDasharray={`${draw} 2`} />
    ))}
    <path d={d} strokeWidth={w} pathLength={1} strokeDasharray={`${draw} 2`} />
  </g>
);

export const Glow: React.FC<{x: number; y: number; r: number; color?: string; o?: number}> = ({x, y, r, color = 'gold', o = 1}) => (
  <circle cx={x} cy={y} r={r} fill={`url(#glow-${color})`} opacity={o} />
);

export const Defs = () => (
  <defs>
    {([['gold', C.gold], ['white', C.white], ['teal', '#3fb08b'], ['amber', '#f0912a']] as const).map(([n, c]) => (
      <radialGradient id={`glow-${n}`} key={n}>
        <stop offset="0" stopColor={c} stopOpacity=".75" />
        <stop offset=".25" stopColor={c} stopOpacity=".32" />
        <stop offset=".6" stopColor={c} stopOpacity=".07" />
        <stop offset="1" stopColor={c} stopOpacity="0" />
      </radialGradient>
    ))}
  </defs>
);

export const Node: React.FC<{x: number; y: number; r?: number; k?: number}> = ({x, y, r = 11, k = 1}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <Glow x={0} y={0} r={r * 6} color="white" />
    <circle r={r} fill={C.white} />
    <circle r={r * 1.9} fill="none" stroke={C.gold} strokeWidth={2.5} />
  </g>
);
