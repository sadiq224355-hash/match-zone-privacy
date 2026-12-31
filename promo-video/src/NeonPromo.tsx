import {Audio} from '@remotion/media';
import {getLength} from '@remotion/paths';
import React from 'react';
import {AbsoluteFill, random, staticFile, useCurrentFrame} from 'remotion';
import {C, hit, inn, mix, out, p, Shot, snap, useT} from './lib';
import {glide, pan, slide, Slide} from './Promo';
import {ARM_L, ARM_R, BODY, FACE, HOOD, OPEN, pointAt, UI} from './scenes';
import {Title} from './Titles';

/* 9:16 neon version. Same timing and script as Promo, laid out for phones. */
const N = {bg: '#070414', panel: '#150b36', violet: '#8B3DFF', magenta: '#E64BFF', blue: '#2F7BFF', cyan: '#35E0FF', white: '#FFFFFF'};
const GRAD = `linear-gradient(100deg, ${N.cyan}, ${N.blue} 35%, ${N.violet} 68%, ${N.magenta})`;
const CX = 540, CY = 880;
const linear = (x: number) => x;

const ACCENT: React.CSSProperties = {
  backgroundImage: `linear-gradient(90deg, #ef8bff, #b07bff 50%, #55d9ff)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
  padding: '.3em .06em', margin: '-.3em -.06em', filter: 'drop-shadow(0 0 22px rgba(139,61,255,.75))',
};

const V: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>
    <defs>
      <linearGradient id="n-line" gradientUnits="userSpaceOnUse" x1={60} x2={1020} y1={0} y2={0}>
        <stop offset="0" stopColor={N.cyan} /><stop offset=".35" stopColor={N.blue} /><stop offset=".68" stopColor={N.violet} /><stop offset="1" stopColor={N.magenta} />
      </linearGradient>
      <linearGradient id="n-ring" gradientUnits="userSpaceOnUse" x1={-330} x2={330} y1={-330} y2={330}>
        <stop offset="0" stopColor={N.cyan} /><stop offset=".4" stopColor={N.blue} /><stop offset=".7" stopColor={N.violet} /><stop offset="1" stopColor={N.magenta} />
      </linearGradient>
      {Object.entries({cyan: N.cyan, violet: N.violet, magenta: N.magenta, blue: N.blue, white: '#e9dcff'}).map(([k, c]) => (
        <radialGradient id={`n-${k}`} key={k}>
          <stop offset="0" stopColor={c} stopOpacity=".8" /><stop offset=".25" stopColor={c} stopOpacity=".34" />
          <stop offset=".6" stopColor={c} stopOpacity=".08" /><stop offset="1" stopColor={c} stopOpacity="0" />
        </radialGradient>
      ))}
    </defs>
    {children}
  </svg>
);

const Halo: React.FC<{x: number; y: number; r: number; c?: string; o?: number}> = ({x, y, r, c = 'violet', o = 1}) => (
  <circle cx={x} cy={y} r={r} fill={`url(#n-${c})`} opacity={o} />
);

/** Neon tube: soft coloured glow, saturated body, near-white core. */
const Tube: React.FC<{d: string; draw?: number; w?: number; stroke?: string; o?: number; core?: number}> = ({d, draw = 1, w = 8, stroke = 'url(#n-line)', o = 1, core = 0.85}) =>
  draw <= 0 ? null : (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o}>
      {[[8, 0.05], [5.2, 0.08], [3.2, 0.14], [1.9, 0.3], [1, 1]].map(([m, a]) => (
        <path key={m} d={d} stroke={stroke} strokeWidth={w * m} opacity={a} pathLength={1} strokeDasharray={`${draw} 2`} />
      ))}
      <path d={d} stroke="#f6efff" strokeWidth={w * 0.32} opacity={core} pathLength={1} strokeDasharray={`${draw} 2`} />
    </g>
  );

const Spot: React.FC<{x: number; y: number; k?: number; r?: number; c?: string}> = ({x, y, k = 1, r = 14, c = 'cyan'}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <Halo x={0} y={0} r={r * 7} c={c} /><circle r={r} fill={N.white} />
    <circle r={r * 2} fill="none" stroke={c === 'cyan' ? N.cyan : N.magenta} strokeWidth={3} />
  </g>
);

/* ---------- stage ---------- */
const NeonBackground = () => {
  const t = useT();
  const blob = (x: number, y: number, r: number, c: string) => `radial-gradient(circle ${r}px at ${x}px ${y}px, ${c}, transparent)`;
  const beat = t > 3 && t < 18 ? (1 - (t % 0.5) / 0.5) ** 2 : 0;
  return (
    <AbsoluteFill style={{background: N.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: [
        blob(180 + Math.sin(t * 0.6) * 130, 420 + Math.cos(t * 0.5) * 120, 820, 'rgba(110,40,230,.42)'),
        blob(920 + Math.cos(t * 0.5) * 140, 980 + Math.sin(t * 0.7) * 160, 780, 'rgba(30,90,240,.36)'),
        blob(420 + Math.sin(t * 0.8) * 200, 1500, 700, 'rgba(190,40,220,.22)'),
      ].join(',')}} />
      <div style={{position: 'absolute', left: 0, top: 1500, width: 1080, height: 420, overflow: 'hidden', perspective: 420, perspectiveOrigin: '50% 0%',
        maskImage: 'linear-gradient(transparent, #000 30%, #000 75%, rgba(0,0,0,.4))'}}>
        <div style={{position: 'absolute', left: -1500, width: 4080, top: 0, height: 1500, transformOrigin: '50% 0', transform: 'rotateX(72deg)',
          backgroundImage: `linear-gradient(${N.violet} 4px, transparent 4px), linear-gradient(90deg, ${N.blue} 4px, transparent 4px)`,
          backgroundSize: '136px 136px', backgroundPosition: `0px ${(t * 190) % 136}px`, opacity: 0.5 + beat * 0.3}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 1499, width: 1080, height: 3, background: `linear-gradient(90deg, transparent, ${N.blue}, ${N.magenta}, transparent)`, opacity: 0.55}} />
      <div style={{position: 'absolute', left: -200, top: 1380, width: 1480, height: 240, background: 'radial-gradient(ellipse 50% 50%, rgba(150,60,255,.38), transparent)', opacity: 0.7 + beat * 0.3}} />
    </AbsoluteFill>
  );
};

const MOTES = new Array(48).fill(0).map((_, i) => ({x: random(`nx${i}`) * 1080, y: random(`ny${i}`) * 2000, z: random(`nz${i}`) ** 2, f: random(`nf${i}`) * 6.28, c: i % 3}));
const Motes = () => {
  const t = useT();
  return (
    <V>{MOTES.map((m, i) => {
      const y = (((m.y - t * (16 + m.z * 60)) % 2000) + 2000) % 2000 - 40;
      const x = m.x + Math.sin(t * 0.8 + m.f) * 26;
      return <g key={i} opacity={(0.3 + m.z * 0.6) * (0.65 + 0.35 * Math.sin(t * 2.2 + m.f))}>
        <Halo x={x} y={y} r={10 + m.z * 30} c={['cyan', 'violet', 'magenta'][m.c]} /><circle cx={x} cy={y} r={1.4 + m.z * 2.4} fill="#efe6ff" />
      </g>;
    })}</V>
  );
};

const NeonFinish = () => {
  const f = useCurrentFrame();
  const t = useT();
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 48%, transparent 55%, rgba(3,1,12,.6) 100%)'}} />
      <AbsoluteFill style={{background: '#b9a0ff', opacity: 0.22 * hit(t, 3, 0.35) + 0.26 * hit(t, 18, 0.45)}} />
      <AbsoluteFill style={{background: N.bg, opacity: Math.max(1 - p(t, 0, 0.35), p(t, 20.6, 21.4))}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, backgroundSize: '2432px 1536px', opacity: 0.045,
        backgroundPosition: `${-Math.floor(random(`a${f >> 1}`) * 2000)}px ${-Math.floor(random(`b${f >> 1}`) * 1500)}px`}} />
    </>
  );
};

/* ---------- 0-3 s ---------- */
const BEZ = 'M110 650 C290 650 360 480 540 480 C720 480 790 310 970 310';
const BEZ_LEN = getLength(BEZ);
const PILLS: [number, number, number, string][] = [
  [0, 90, 250, N.violet], [0, 360, 180, N.cyan], [0, 560, 410, '#3a2590'],
  [1, 150, 150, N.magenta], [1, 320, 330, '#3a2590'], [1, 670, 260, N.blue],
  [2, 90, 340, '#3a2590'], [2, 450, 290, N.violet], [2, 760, 210, N.cyan],
];

const Curve = () => {
  const t = useT();
  const draw = p(t, 0.3, 1.8);
  const head = pointAt(BEZ, BEZ_LEN * draw);
  const z = p(t, 2.72, 3.1, inn);
  const h = p(t, 1.1, 1.7, out);
  const play = mix(90, 950, p(t, 0.5, 3.1, linear));
  return (
    <V style={{transformOrigin: '540px 640px', scale: String(mix(1, 1.05, p(t, 0, 3, linear)) * mix(1, 3, z)), opacity: 1 - p(t, 2.88, 3.1), filter: z > 0.02 ? `blur(${z * 10}px)` : undefined}}>
      <Tube d={BEZ} draw={draw} w={11} />
      {draw > 0 && draw < 1 && <Halo x={head.x} y={head.y} r={150} c="white" />}
      <g stroke={N.white} strokeWidth={3} fill={N.bg} opacity={h}>
        <line x1={540 - 190 * h} x2={540 + 190 * h} y1={480} y2={480} /><circle cx={540 - 190 * h} cy={480} r={10} /><circle cx={540 + 190 * h} cy={480} r={10} />
      </g>
      <Spot x={540} y={480} k={t > 2.65 ? 0 : p(t, 1, 1.4, snap)} />
      <line x1={90} x2={mix(90, 990, p(t, 0.3, 1.2, out))} y1={1160} y2={1160} stroke={N.violet} strokeWidth={3} />
      {new Array(46).fill(0).map((_, i) => <line key={i} x1={90 + i * 20} x2={90 + i * 20} y1={1160} y2={1160 - (i % 5 ? 10 : 24)} strokeWidth={3}
        stroke={i % 5 ? N.violet : N.cyan} opacity={p(t, 0.3 + i * 0.015, 0.5 + i * 0.015)} />)}
      {PILLS.map(([r, x, w, c], i) => {
        const k = p(t, 0.5 + r * 0.16 + (i % 3) * 0.14, 1.2 + r * 0.16 + (i % 3) * 0.14, out);
        const lit = play > x && play < x + w;
        return k > 0.01 && <g key={i} opacity={Math.min(1, k * 3)}>
          <rect x={x - 9} y={1185 + r * 82} width={Math.max(60, w * k) + 18} height={78} rx={39} fill={c} opacity={lit ? 0.32 : 0.1} />
          <rect x={x} y={1194 + r * 82} width={Math.max(60, w * k)} height={60} rx={30} fill={c} opacity={lit ? 1 : 0.8} />
          <rect x={x + 24} y={1206 + r * 82} width={Math.max(8, w * k - 48)} height={5} rx={2.5} fill={N.white} opacity={0.35} />
        </g>;
      })}
      <g transform={`translate(${play} 0)`} opacity={p(t, 0.4, 0.6)}>
        <ellipse cy={1300} rx={46} ry={190} fill="url(#n-white)" opacity={0.5} /><line y1={1130} y2={1440} stroke={N.white} strokeWidth={5} />
        <path d="M-17 1112 h34 v18 l-17 17 l-17 -17 z" fill={N.white} />
      </g>
    </V>
  );
};

/* ---------- portal (3-6 s and 18-21.5 s) ---------- */
const arc = (r: number, a: number, b: number) => {
  const q = (d: number) => `${r * Math.cos(d * Math.PI / 180)} ${r * Math.sin(d * Math.PI / 180)}`;
  return `M${q(a)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${q(b)}`;
};
const Portal: React.FC<{t: number; k: number; pulse: number}> = ({t, k, pulse}) => {
  const rot = t * 16 - (1 - k) * 200;
  const split = 5 + pulse * 16;
  return (
    <g>
      <circle r={480} fill="url(#n-violet)" opacity={0.35 * k + pulse * 0.35} />
      <circle r={330} fill={N.bg} opacity={0.55 * k} />
      <g opacity={0.5}>
        <circle r={330} cx={-split} fill="none" stroke={N.cyan} strokeWidth={4} opacity={k} /><circle r={330} cx={split} fill="none" stroke={N.magenta} strokeWidth={4} opacity={k} />
      </g>
      {[0, 120, 240].map((a) => <g key={a} transform={`rotate(${a + rot})`}><Tube d={arc(330, 0, Math.max(1, 106 * k))} w={13} stroke="url(#n-ring)" /></g>)}
      {[0, 180].map((a) => <g key={a} transform={`rotate(${a - rot * 1.7})`} opacity={k}><Tube d={arc(388, 0, 62)} w={4} stroke={a ? N.magenta : N.cyan} core={0.5} /></g>)}
      <circle r={428} fill="none" stroke={N.violet} strokeWidth={14} pathLength={360} strokeDasharray=".5 5.5" transform={`rotate(${rot * 0.4})`} opacity={0.8 * k} />
      {[0, 1, 2].map((i) => {
        const a = (t * (50 + i * 22) + i * 120) * Math.PI / 180;
        return <g key={i} opacity={k}><Halo x={428 * Math.cos(a)} y={428 * Math.sin(a)} r={46} c={['cyan', 'magenta', 'violet'][i]} /><circle cx={428 * Math.cos(a)} cy={428 * Math.sin(a)} r={7} fill={N.white} /></g>;
      })}
    </g>
  );
};

const PortalScene: React.FC<{at: number; drop?: boolean; icon?: boolean}> = ({at, drop, icon}) => {
  const t = useT();
  const pulse = hit(t, at + 0.03, 0.8) + 0.3 * hit(t, at + 1, 0.4) + 0.3 * hit(t, at + 2, 0.4);
  const fall = p(t, 2.62, 3.02, inn);
  const s = p(t, icon ? at - 0.18 : at, icon ? at + 0.08 : at + 0.5, snap);
  const ik = p(t, 18.9, 19.3, snap);
  return (
    <V>
      {drop && <>
        <Tube d={`M${CX} 480 L${CX} ${CY}`} draw={p(t, 2.62, 3.02, inn)} w={7} stroke={N.cyan} o={1 - p(t, 3.05, 3.4)} />
        {t < 3.3 && <g opacity={1 - p(t, 3.02, 3.3)}><Spot x={CX} y={mix(480, CY, fall)} k={p(t, 2.6, 2.7)} /></g>}
      </>}
      {t >= at && [0, 0.12].map((d, i) => <circle key={d} cx={CX} cy={CY} r={330 + p(t, at + d, at + 0.9 + d, out) * 620} fill="none" stroke={i ? N.magenta : N.cyan} strokeWidth={5} opacity={0.6 * (1 - p(t, at + d, at + 0.8 + d))} />)}
      <ellipse cx={CX} cy={1560} rx={430} ry={70} fill="url(#n-violet)" opacity={p(t, at + 0.2, at + 0.9) * (0.8 + pulse * 0.4)} />
      <g transform={`translate(${CX} ${CY}) scale(${mix(0.04, 1, s)})`} opacity={p(t, icon ? at - 0.18 : at - 0.02, icon ? at - 0.1 : at + 0.05)}>
        <Portal t={t} k={p(t, icon ? at - 0.18 : at, at + 0.7, out)} pulse={pulse} />
      </g>
      {icon && <g transform={`translate(${CX} ${1420 + Math.sin(t * 5) * 8}) scale(${ik * 1.25})`}>
        <Halo x={0} y={0} r={150} c="magenta" o={0.7} />
        <path d="M-62 -4 L62 -56 L22 62 L-6 16 Z" fill={N.panel} />
        <Tube d="M-62 -4 L62 -56 L22 62 L-6 16 Z M62 -56 L-6 16" w={6} stroke={N.magenta} />
      </g>}
    </V>
  );
};

/** Light streaks that sell the whip-pans. */
const Streaks: React.FC<{at: number}> = ({at}) => {
  const t = useT();
  const k = p(t, at - 0.3, at + 0.32, linear);
  return <V>{new Array(16).fill(0).map((_, i) => {
    const x = 1500 - k * (3000 + random(`s${i}`) * 1600) + random(`o${i}`) * 700, y = 200 + random(`h${i}`) * 1500;
    return <rect key={i} x={x} y={y} width={300 + random(`w${i}`) * 500} height={3 + random(`t${i}`) * 7} rx={5} fill={[N.cyan, N.violet, N.magenta][i % 3]} opacity={0.65 * Math.sin(Math.PI * k)} />;
  })}</V>;
};

/* ---------- 6-9 s ---------- */
const BOKEH = [[120, 760, 90, 'violet'], [960, 700, 110, 'cyan'], [230, 1010, 62, 'magenta'], [890, 980, 70, 'blue'], [60, 1240, 100, 'blue'], [1010, 1240, 84, 'magenta'], [330, 640, 46, 'cyan'], [770, 610, 52, 'violet']] as const;
const Designer = () => {
  const t = useT();
  const d = p(t, 5.8, 9.2, linear);
  const flick = t < 6.35 ? (Math.floor(t * 24) % 3 ? 1 : 0.35) : 1;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 95% 48% at 50% 45%, #2a1266 0%, #130a38 45%, ${N.bg} 100%)`}}>
      <V style={{transformOrigin: '540px 1000px', scale: String(mix(1, 1.05, d))}}>
        <defs>
          <linearGradient id="n-cloth" x1="0" x2="1"><stop offset="0" stopColor="#0f2350" /><stop offset=".4" stopColor="#0b0722" /><stop offset=".7" stopColor="#0f0826" /><stop offset="1" stopColor="#3d1060" /></linearGradient>
          <linearGradient id="n-rim" gradientUnits="userSpaceOnUse" x1="1060" x2="1740" y1="0" y2="0"><stop offset="0" stopColor={N.cyan} /><stop offset=".42" stopColor={N.blue} stopOpacity=".3" /><stop offset=".6" stopColor={N.violet} stopOpacity=".35" /><stop offset="1" stopColor={N.magenta} /></linearGradient>
          <linearGradient id="n-face" x1="0" x2="1"><stop offset="0" stopColor="#1b5f9a" /><stop offset=".25" stopColor="#0e1440" /><stop offset=".7" stopColor="#180a35" /><stop offset="1" stopColor="#a02bc4" /></linearGradient>
          <linearGradient id="n-desk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1d0f4a" /><stop offset=".5" stopColor="#0b0624" /><stop offset="1" stopColor="#050210" /></linearGradient>
          <clipPath id="n-open"><path d={OPEN} /></clipPath>
        </defs>
        {BOKEH.map(([x, y, r, c], i) => <g key={i} opacity={0.35 + 0.2 * Math.sin(t * 1.4 + i * 2)}>
          <circle cx={x + (d - 0.5) * r} cy={y} r={r} fill={N[c]} opacity={0.35} /><circle cx={x + (d - 0.5) * r} cy={y} r={r} fill="none" stroke={N[c]} strokeWidth={2} opacity={0.6} />
        </g>)}
        <g transform="translate(540 940)" opacity={flick}>
          <circle r={560} fill="url(#n-violet)" opacity={0.5} />
          <g transform={`rotate(${120 + t * 5})`}><Tube d={arc(365, 0, 300)} w={14} stroke="url(#n-ring)" /></g>
        </g>
        <g transform="translate(-1350 303) scale(1.35)">
          <g transform={`translate(0 ${Math.sin(t * 2) * 1.6})`}>
            <path d={BODY} fill="url(#n-cloth)" stroke="url(#n-rim)" strokeWidth={4.5} />
            <path d="M1330 640 C1296 700 1268 760 1256 830 M1470 640 C1504 700 1532 760 1544 830 M1400 640 V830" fill="none" stroke={N.violet} strokeWidth={2.4} opacity={0.8} />
            <path d={HOOD} fill="url(#n-cloth)" stroke="url(#n-rim)" strokeWidth={5} />
            <path d={OPEN} fill="#04020c" />
            <g clipPath="url(#n-open)"><path d="M1352 500 H1448 V620 H1352 Z" fill="#0a0620" /><path d={FACE} fill="url(#n-face)" /><ellipse cx={1400} cy={328} rx={108} ry={84} fill="#04020c" opacity={0.8} /></g>
            <path d={OPEN} fill="none" stroke="url(#n-rim)" strokeWidth={3.4} />
            <path d="M1364 606 C1358 650 1362 690 1356 726 M1436 606 C1442 650 1438 690 1444 726" fill="none" stroke={N.cyan} strokeWidth={3.4} strokeLinecap="round" />
          </g>
          <rect x={900} y={872} width={1000} height={420} fill="url(#n-desk)" /><rect x={900} y={870} width={1000} height={3.5} fill={N.violet} />
          <ellipse cx={1400} cy={936} rx={380} ry={28} fill="#04020c" opacity={0.8} />
          <path d={ARM_L} fill="#150c38" stroke="url(#n-rim)" strokeWidth={4} /><path d={ARM_R} fill="#1b0c3c" stroke="url(#n-rim)" strokeWidth={4} />
          <g stroke="#04020c" strokeWidth={2.5}>
            <path d="M1354 812 C1376 786 1424 786 1446 812 C1458 838 1456 872 1440 894 C1420 908 1380 908 1360 894 C1344 872 1342 838 1354 812 Z" fill="#22306e" />
            {[0, 1, 2, 3].map((i) => <g key={i}>
              <rect x={1362 - i * 1.5} y={818 + i * 20} width={46} height={17} rx={8.5} fill="#2c5296" transform={`rotate(14 1385 ${826 + i * 20})`} />
              <rect x={1394 + i * 1.5} y={810 + i * 20} width={48} height={17} rx={8.5} fill="#7a36a8" transform={`rotate(-14 1418 ${818 + i * 20})`} />
            </g>)}
            <path d="M1378 806 C1384 790 1402 788 1408 800 C1410 810 1396 816 1384 816 Z" fill="#3560a8" /><path d="M1424 806 C1420 790 1402 788 1396 800 C1394 810 1406 816 1418 816 Z" fill="#8c40bd" />
          </g>
          <g transform="translate(-20 0)">
            <Halo x={1610} y={985} r={230} c="cyan" o={0.6} />
            <path d="M1524 958 Q1530 948 1542 948 L1712 960 Q1726 962 1722 974 L1698 1026 Q1692 1036 1678 1035 L1494 1018 Q1480 1016 1486 1004 Z" fill="#0a1a44" stroke={N.cyan} strokeWidth={4} />
            <path d="M1534 962 L1706 974 L1684 1022 L1500 1006 Z" fill={N.blue} opacity={0.5} /><path d="M1534 962 L1590 966 L1552 1010 L1500 1006 Z" fill={N.white} opacity={0.14} />
          </g>
        </g>
      </V>
    </AbsoluteFill>
  );
};

/* ---------- 9-12 s ---------- */
const PH = {y: 1075, w: 372, h: 730, s: 1.16, ry: -20, rx: 8, rz: 5};
const CARDS = [{text: 'سرعة', c: 'cyan', from: 1}, {text: 'سلاسة', c: 'violet', from: -1}, {text: 'تجربة نظيفة', c: 'magenta', from: 1}] as const;
const Icon: React.FC<{i: number; t: number}> = ({i, t}) => {
  const g = p(t, 9.5 + i * 0.5, 10.3 + i * 0.5, out);
  const wave = `M-82 0 ${new Array(33).fill(0).map((_, j) => `L${-82 + j * 5.1} ${Math.sin(j * 0.42 - t * 7) * 34 * g}`).join(' ')}`;
  return (
    <svg width={230} height={230} viewBox="-115 -115 230 230" style={{position: 'absolute', left: 20, top: 20, overflow: 'visible'}}>
      {i === 0 && <><Tube d={arc(76, 150, 390)} w={9} stroke="#2a2266" core={0} /><Tube d={arc(76, 150, 390)} draw={0.85 * g} w={10} stroke={N.cyan} />
        <g transform={`rotate(${150 + 204 * g + Math.sin(t * 30) * 2 * g})`}><path d="M-10 -7 L58 0 L-10 7 Z" fill={N.white} /></g><circle r={13} fill={N.white} /></>}
      {i === 1 && <><Tube d={wave} w={10} stroke="#a873ff" /><circle cx={82} cy={Math.sin(32 * 0.42 - t * 7) * 34 * g} r={12} fill={N.white} /></>}
      {i === 2 && <><Tube d="M-78 -46 a30 30 0 0 1 30 -30 H48 a30 30 0 0 1 30 30 V46 a30 30 0 0 1 -30 30 H-48 a30 30 0 0 1 -30 -30 Z" draw={g} w={8} stroke={N.magenta} /><Tube d="M-34 4 L-8 30 L40 -26" draw={p(t, 10.75, 11.1, out)} w={11} stroke={N.magenta} /></>}
    </svg>
  );
};

const Cards = () => {
  const t = useT();
  const m = p(t, 11.55, 12);
  return (
    <AbsoluteFill style={{perspective: 1800, perspectiveOrigin: `540px ${PH.y}px`}}>
      {CARDS.map(({text, c, from}, i) => {
        const at = 9.5 + i * 0.5;
        const k = p(t, at - 0.32, at + 0.06, snap);
        const beat = 0.5 * hit(t, at, 0.5) + 0.35 * (hit(t, 11, 0.4) + hit(t, 11.5, 0.4));
        const mid = i === 1;
        const w = mid ? mix(860, PH.w * PH.s, m) : 860, h = mid ? mix(270, PH.h * PH.s, m) : 270;
        const y = mix(630 + i * 330, mid ? PH.y : 630 + i * 330 + (i - 1) * 1100, m);
        return (
          <div key={i} style={{position: 'absolute', left: 540 - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: mix(52, mid ? 62 : 52, m), border: `4px solid ${N[c]}`,
            background: 'linear-gradient(120deg, rgba(46,24,120,.75), rgba(16,8,48,.85))', opacity: p(t, at - 0.3, at - 0.15),
            boxShadow: `0 0 ${40 + beat * 80}px ${N[c]}${beat > 0.3 ? 'bb' : '77'}, inset 0 0 50px ${N[c]}33`,
            transform: `translateX(${from * (1 - k) * 900}px) rotateZ(${from * (1 - k) * 8 + (mid ? PH.rz * m : 0)}deg) ${mid ? `rotateY(${PH.ry * m}deg) rotateX(${PH.rx * m}deg)` : ''} scale(${1 + beat * 0.04})`}}>
            <div style={{opacity: mid ? 1 - p(t, 11.5, 11.72) : 1}}>
              <Icon i={i} t={t} />
              <div dir="rtl" style={{position: 'absolute', right: 56, top: 0, height: 262, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', fontFamily: 'Cairo', fontWeight: 900, fontSize: 92, color: N.white, textShadow: `0 0 30px ${N[c]}`}}>{text}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- 12-15 s ---------- */
const RECOLOR: Record<string, string> = {
  [C.gold]: `linear-gradient(120deg, ${N.violet}, ${N.magenta})`, [C.teal]: '#7f6be8', [C.edge]: '#f1e8ff', '#13402f': '#23155c', '#8fd3bb': '#bfe9ff',
  'linear-gradient(135deg,#2C7C61,#174f3e)': `linear-gradient(135deg, ${N.cyan}, ${N.blue} 55%, ${N.violet})`,
};
const Phone = () => {
  const t = useT();
  const k0 = p(t, 12, 12.6, out);
  const load = p(t, 12.3, 14.6);
  const done = hit(t, 14.6, 0.5);
  const sway = Math.sin((t - 12) * 1.2) * p(t, 12.2, 13.2);
  return (
    <AbsoluteFill>
      <V><Halo x={400} y={PH.y - 80} r={640} c="blue" o={0.45 * k0} /><Halo x={700} y={PH.y + 120} r={600} c="magenta" o={0.35 * k0 + done * 0.4} /></V>
      <AbsoluteFill style={{perspective: 1800, perspectiveOrigin: `540px ${PH.y}px`}}>
        <div style={{position: 'absolute', left: 540 - PH.w / 2, top: PH.y - PH.h / 2, width: PH.w, height: PH.h, transformStyle: 'preserve-3d',
          transform: `rotateZ(${PH.rz}deg) rotateY(${PH.ry + sway * 7}deg) rotateX(${PH.rx - sway * 2}deg) scale3d(${PH.s},${PH.s},${PH.s})`}}>
          {[1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', inset: -9, borderRadius: 62, border: `3px solid ${i % 2 ? N.violet : N.blue}`, opacity: 0.6 * k0, transform: `translateZ(${-i * 10 * k0}px)`}} />)}
          <div style={{position: 'absolute', inset: 0, borderRadius: 54, background: 'linear-gradient(160deg, #1a0f4a, #0b0626)', border: `3.5px solid ${N.violet}`, boxSizing: 'border-box'}} />
          <div style={{position: 'absolute', inset: -9, borderRadius: 62, border: `4px solid ${N.cyan}`, opacity: k0, boxShadow: `0 0 ${50 + done * 90}px ${N.violet}, 0 0 14px ${N.cyan}`}} />
          <div style={{position: 'absolute', left: PH.w / 2 - 44, top: 18, width: 88, height: 22, borderRadius: 11, background: '#04020c', opacity: k0}} />
          {UI.map(([x, y, w, h, r, c, fx, fy, at], i) => {
            const k = p(t, at - 0.1, at + 0.4, out);
            return k > 0 && <div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: RECOLOR[c] ?? c, opacity: Math.min(1, k * 1.6),
              transform: `translate3d(${fx * (1 - k)}px, ${fy * (1 - k)}px, ${10 + (1 - k) * 260}px)`, boxShadow: h > 40 ? '0 8px 26px rgba(80,30,200,.45)' : undefined}} />;
          })}
        </div>
      </AbsoluteFill>
      <V style={{opacity: p(t, 12.1, 12.4)}}>
        <rect x={120} y={1602} width={840} height={16} rx={8} fill="#2a1a6b" />
        <Tube d={`M128 1610 H${132 + 820 * load}`} w={16} />
        <Halo x={132 + 820 * load} y={1610} r={90 + done * 170} c="white" /><circle cx={132 + 820 * load} cy={1610} r={13} fill={N.white} />
      </V>
    </AbsoluteFill>
  );
};

/* ---------- 15-18 s ---------- */
const GROW = 'M70 1450 C330 1430 470 1340 610 1130 C720 965 800 800 950 740';
const GROW_LEN = getLength(GROW);
const DOTS = [[0.4, 16], [0.7, 16.5], [1, 17]].map(([f, at]) => ({...pointAt(GROW, GROW_LEN * f), at}));
const yAt = (x: number) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (pointAt(GROW, GROW_LEN * m).x < x) a = m; else b = m; } return pointAt(GROW, GROW_LEN * a).y; };
const BARS = new Array(8).fill(0).map((_, i) => ({x: 90 + i * 112, y: yAt(136 + i * 112) + 46}));

const Growth = () => {
  const t = useT();
  const draw = t < 16 ? 0.4 * p(t, 15, 16, (x) => 1 - (1 - x) ** 1.4) : t < 16.5 ? mix(0.4, 0.7, (t - 16) / 0.5) : mix(0.7, 1, p(t, 16.5, 17, (x) => 1 - (1 - x) ** 1.3));
  const head = pointAt(GROW, GROW_LEN * draw);
  const move = p(t, 17.35, 17.84), z = p(t, 17.5, 18.02, inn), end = DOTS[2];
  return (
    <V style={{opacity: 1 - p(t, 17.86, 18)}}>
      <defs><linearGradient id="n-bar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={N.violet} stopOpacity=".85" /><stop offset="1" stopColor={N.blue} stopOpacity=".08" /></linearGradient></defs>
      <g transform={`translate(${mix(CX, CX, move)} ${mix(960, CY, move)}) scale(${mix(1, 5, z)}) translate(${-mix(CX, end.x, move)} ${-mix(960, end.y, move)})`}>
        <g opacity={1 - p(t, 17.3, 17.7)}>
          {BARS.map((b, i) => {
            const k = p(t, 15.15 + i * 0.22, 15.6 + i * 0.22, snap);
            const h = Math.max(0, (1500 - b.y) * k);
            return h > 2 && <g key={i}><rect x={b.x} y={1500 - h} width={92} height={h} rx={Math.min(18, h / 2)} fill="url(#n-bar)" /><rect x={b.x} y={1500 - h} width={92} height={5} rx={2.5} fill={N.cyan} opacity={0.9} /></g>;
          })}
        </g>
        <Tube d={GROW} draw={draw} w={14} />
        {t > 15.05 && t < 17.05 && <Halo x={head.x} y={head.y} r={170} c="white" />}
        {DOTS.map((n, i) => <g key={i}>
          {t > n.at && <circle cx={n.x} cy={n.y} r={24 + 150 * p(t, n.at, n.at + 0.7, out)} fill="none" stroke={N.magenta} strokeWidth={5} opacity={1 - p(t, n.at, n.at + 0.7)} />}
          <Spot x={n.x} y={n.y} r={18} k={p(t, n.at - 0.03, n.at + 0.3, snap)} c={i % 2 ? 'magenta' : 'cyan'} />
        </g>)}
      </g>
    </V>
  );
};

/* ---------- titles: kept inside the area Reels and TikTok leave uncovered ---------- */
const NeonTitles = () => (
  <>
    <Shot name="Text 1" from={0.3} to={2.8}><Title accent={ACCENT} x={CX} y={890} end={2.8} lines={[
      {text: 'تصميم التطبيقات', at: 0.4, size: 106}, {text: 'مو بس واجهات حلوة...', at: 1.1, size: 82, gold: true}]} /></Shot>
    <Shot name="Text 2" from={3.2} to={5.8}><Title accent={ACCENT} x={CX} y={CY - 10} end={5.8} gap={1.3} lines={[
      {text: 'التطبيق القوي', at: 3.4, size: 78}, {text: 'يكبّر مشروعك', at: 3.9, size: 84, gold: true}, {text: 'فعلاً!', at: 4.5, size: 112}]} /></Shot>
    <Shot name="Text 3" from={6.2} to={8.85}><Title accent={ACCENT} x={CX} y={375} end={8.85} lines={[
      {text: 'الكل يركّز على الشكل،', at: 6.35, size: 88}, {text: 'وينسون الأهم...', at: 7.4, size: 114, gold: true}]} /></Shot>
    <Shot name="Text 4" from={9.1} to={11.65}><Title accent={ACCENT} x={CX} y={360} end={11.65} lines={[{text: 'السر بالنتيجة:', at: 9.15, size: 128, gold: true}]} /></Shot>
    <Shot name="Text 5" from={12.1} to={14.85}><Title accent={ACCENT} x={CX} y={400} end={14.85} gap={1.3} lines={[
      {text: 'أني أصمّم تطبيقك', at: 12.2, size: 104, gold: true}, {text: 'من أول فكرة', at: 12.9, size: 82}, {text: 'لحد ما ينزل بيد كل زبون', at: 13.5, size: 76}]} /></Shot>
    <Shot name="Text 6" from={15.2} to={17.5}><Title accent={ACCENT} x={CX} y={430} end={17.5} lines={[
      {text: 'تطبيق مرتّب', at: 15.3, size: 136}, {text: 'يخلي العميل يرجعلك', at: 15.95, size: 94, gold: true}]} /></Shot>
    <Shot name="Text 7" from={18} to={21.5}><Title accent={ACCENT} x={CX} y={CY - 8} end={21.4} gap={1.32} lines={[
      {text: 'جاهز نبدي؟', at: 18.1, size: 100, gold: true}, {text: 'دزّلي فكرتك', at: 18.6, size: 78}, {text: 'بالخاص هسه!', at: 18.85, size: 78}]} /></Shot>
  </>
);

export const NeonPromo: React.FC<{voiceover: boolean}> = ({voiceover}) => (
  <AbsoluteFill>
    <NeonBackground />
    <Shot name="1 Curve and timeline" from={0} to={3.12}><Curve /></Shot>
    <Shot name="2 Portal" from={2.55} to={6.3}><Slide x={(t) => -pan(t)}><PortalScene at={3} drop /></Slide></Shot>
    <Shot name="3 Designer" from={5.7} to={9.25}><Slide x={(t) => 1 - pan(t) - slide(t)}><Designer /></Slide></Shot>
    <Shot name="4 Cards" from={8.75} to={12}><Slide x={(t) => 1 - slide(t)}><Cards /></Slide></Shot>
    <Shot name="5 Phone" from={12} to={15.3}><Slide y={(t) => glide(t)}><Phone /></Slide></Shot>
    <Shot name="6 Growth" from={14.7} to={18.02}><Slide y={(t) => glide(t) - 1}><Growth /></Slide></Shot>
    <Shot name="7 Call to action" from={17.8} to={21.5}><PortalScene at={18} icon /></Shot>
    <Shot name="Streaks 1" from={5.6} to={6.35}><Streaks at={5.97} /></Shot>
    <Shot name="Streaks 2" from={8.65} to={9.35}><Streaks at={8.99} /></Shot>
    <Motes />
    <NeonTitles />
    <NeonFinish />
    <Audio src={staticFile('music.wav')} volume={voiceover ? 0.45 : 1} />
    <Audio src={staticFile('sfx.wav')} volume={voiceover ? 0.6 : 1} />
    {voiceover && <Audio src={staticFile('voiceover.mp3')} />}
  </AbsoluteFill>
);
