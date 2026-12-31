import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {C, Defs, Glow, p, Svg, useT} from './lib';

export const Background = () => {
  const t = useT();
  const breathe = 1 + 0.05 * Math.sin(t * 0.9);
  return (
    <AbsoluteFill style={{background: C.edge}}>
      <AbsoluteFill style={{scale: String(breathe), background:
        `radial-gradient(ellipse 62% 72% at 50% 50%, ${C.center} 0%, #09281d 32%, #061d15 62%, ${C.edge} 100%)`}} />
      <AbsoluteFill style={{opacity: 0.13, backgroundPosition: `${960 - t * 8}px ${540 + t * 4}px`,
        backgroundImage: `linear-gradient(${C.teal} 1px, transparent 1px), linear-gradient(90deg, ${C.teal} 1px, transparent 1px)`,
        backgroundSize: '120px 120px', maskImage: 'radial-gradient(ellipse 60% 65% at 50% 50%, #000, transparent)'}} />
    </AbsoluteFill>
  );
};

const DUST = new Array(70).fill(0).map((_, i) => ({
  x: random(`x${i}`) * 2100 - 90, y: random(`y${i}`) * 1200, z: random(`z${i}`) ** 2, ph: random(`p${i}`) * 6.28,
}));

export const Dust = () => {
  const t = useT();
  return (
    <Svg>
      <Defs />
      {DUST.map((d, i) => {
        const y = (((d.y - t * (10 + d.z * 38)) % 1200) + 1200) % 1200 - 60;
        const x = d.x + Math.sin(t * 0.7 + d.ph) * (12 + d.z * 40);
        return (
          <g key={i} opacity={(0.3 + d.z * 0.6) * (0.65 + 0.35 * Math.sin(t * 2 + d.ph))}>
            <Glow x={x} y={y} r={7 + d.z * 26} o={0.7} />
            <circle cx={x} cy={y} r={1 + d.z * 2.2} fill="#ffe27a" />
          </g>
        );
      })}
    </Svg>
  );
};

/** Viewfinder corners. */
export const Brackets = () => {
  const t = useT();
  const k = p(t, 0.1, 1);
  const m = 56 + (1 - k) * -30;
  const L = 64;
  return (
    <Svg style={{opacity: k * 0.75}}>
      {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => (
        <path key={`${a}${b}`} fill="none" stroke={C.white} strokeWidth={2.5}
          transform={`translate(${a ? 1920 - m : m} ${b ? 1080 - m : m}) scale(${a ? -1 : 1} ${b ? -1 : 1})`}
          d={`M0 ${L} V0 H${L}`} />
      ))}
    </Svg>
  );
};

/** Vignette, plus fine grain that stops the dark gradients from banding. */
export const Finish = () => {
  const f = useCurrentFrame();
  const t = useT();
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 80% at 50% 50%, transparent 60%, rgba(1,8,6,.55) 100%)'}} />
      <AbsoluteFill style={{background: C.edge, opacity: Math.max(1 - p(t, 0, 0.45), p(t, 20.6, 21.4))}} />
      <Img src={staticFile('grain.png')} style={{position: 'absolute', maxWidth: 'none', width: 2432, height: 1536, opacity: 0.05,
        left: -Math.floor(random(`gx${f >> 1}`) * 500), top: -Math.floor(random(`gy${f >> 1}`) * 450)}} />
    </>
  );
};
