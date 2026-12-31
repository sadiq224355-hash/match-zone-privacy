import {getLength, getPointAtLength} from '@remotion/paths';
import {AbsoluteFill} from 'remotion';
import {C, Defs, Glow, GlowPath, hit, inn, inOut, mix, Node, out, p, snap, Svg, useT} from './lib';
import {Reticle} from './Reticle';

export const Ruler: React.FC<{y: number; k: number; x0?: number; x1?: number}> = ({y, k, x0 = 220, x1 = 1700}) => {
  const n = 74;
  return (
    <g>
      <line x1={x0} y1={y} x2={mix(x0, x1, k)} y2={y} stroke={C.teal} strokeWidth={2} />
      {new Array(n + 1).fill(0).map((_, i) => {
        const h = i % 10 === 0 ? 22 : i % 5 === 0 ? 15 : 8;
        const a = Math.min(1, Math.max(0, k * (n + 8) - i) / 8);
        return <line key={i} x1={mix(x0, x1, i / n)} x2={mix(x0, x1, i / n)} y1={y} y2={y - h * a}
          stroke={i % 10 === 0 ? C.white : C.teal} strokeWidth={2} opacity={a * 0.9} />;
      })}
    </g>
  );
};

export const pointAt = (d: string, len: number) => {
  const q = getPointAtLength(d, len);
  return {x: q?.x ?? 0, y: q?.y ?? 0};
};

/* ---------- 0-3 s: Bezier + timeline ---------- */
const BEZ = 'M330 390 C560 390 700 250 960 250 C1220 250 1330 130 1590 130';
const BEZ_LEN = getLength(BEZ);
const PILLS = [
  [0, 250, 330, 0], [0, 600, 210, 1], [0, 830, 420, 0], [0, 1270, 300, 0],
  [1, 340, 190, 1], [1, 550, 450, 0], [1, 1020, 260, 1], [1, 1300, 330, 0],
  [2, 250, 480, 0], [2, 750, 170, 0], [2, 940, 380, 1], [2, 1340, 200, 0],
];

export const SceneCurve = () => {
  const t = useT();
  const draw = p(t, 0.35, 1.9);
  const head = pointAt(BEZ, BEZ_LEN * draw);
  const zoom = p(t, 2.72, 3.12, inn);
  const handles = p(t, 1.15, 1.75, out);
  const play = mix(250, 1500, p(t, 0.5, 3.1, (x) => x));
  const s = mix(1, 1.07, p(t, 0, 3, (x) => x)) * mix(1, 3.2, zoom);
  return (
    <Svg style={{transformOrigin: `960px ${mix(540, 330, p(t, 2.6, 3))}px`, scale: String(s),
      translate: `0px ${-zoom * 260}px`, opacity: 1 - p(t, 2.9, 3.12), filter: zoom > 0.02 ? `blur(${zoom * 9}px)` : undefined}}>
      <Defs />
      <GlowPath d={BEZ} draw={draw} w={6} />
      {draw > 0 && draw < 1 && <Glow x={head.x} y={head.y} r={90} color="white" />}
      <g stroke={C.white} strokeWidth={2.5} fill={C.edge} opacity={handles}>
        <line x1={960 - 230 * handles} x2={960 + 230 * handles} y1={250} y2={250} />
        <circle cx={960 - 230 * handles} cy={250} r={8} /><circle cx={960 + 230 * handles} cy={250} r={8} />
      </g>
      <rect x={321} y={381} width={18} height={18} fill={C.edge} stroke={C.white} strokeWidth={3} opacity={p(t, 0.25, 0.5)} />
      <rect x={1581} y={121} width={18} height={18} fill={C.edge} stroke={C.white} strokeWidth={3} opacity={p(t, 1.8, 2)} />
      <Node x={960} y={250} k={t > 2.65 ? 0 : p(t, 1.05, 1.45, snap) * (1 + 0.25 * hit(t, 2, 0.5))} r={12} />

      <Ruler y={775} k={p(t, 0.3, 1.3, out)} />
      {PILLS.map(([tr, x, w, g], i) => {
        const k = p(t, 0.55 + tr * 0.17 + i % 4 * 0.13, 1.25 + tr * 0.17 + i % 4 * 0.13, out);
        const lit = play > x && play < x + w ? 1 : 0;
        const y = 806 + tr * 62;
        return k > 0.01 ? (
          <g key={i} opacity={Math.min(1, k * 3)}>
            {g ? <rect x={x - 7} y={y - 7} width={w * k + 14} height={58} rx={29} fill={C.gold} opacity={0.1 + lit * 0.12} /> : null}
            <rect x={x} y={y} width={Math.max(44, w * k)} height={44} rx={22} fill={g ? C.gold : C.teal} opacity={g ? 1 : 0.72 + lit * 0.28} />
            <circle cx={x + 22} cy={y + 22} r={7} fill={g ? C.edge : '#8fd3bb'} opacity={0.75} />
          </g>) : null;
      })}
      <g opacity={p(t, 0.4, 0.6)} transform={`translate(${play} 0)`}>
        <rect x={-26} y={738} width={52} height={270} fill="url(#glow-white)" opacity={0.35} />
        <line y1={750} y2={1000} stroke={C.white} strokeWidth={3.5} />
        <path d="M-13 736 h26 v14 l-13 14 l-13 -14 z" fill={C.white} />
      </g>
    </Svg>
  );
};

/* ---------- 3-6 s: drop into the reticle ---------- */
export const SceneReticle = () => {
  const t = useT();
  const drop = p(t, 2.62, 3.02, inn);
  const y = mix(250, 540, drop);
  const k = p(t, 3, 3.75, out);
  const pulse = hit(t, 3.05, 0.7) + 0.5 * hit(t, 4, 0.4) + 0.5 * hit(t, 5, 0.4);
  return (
    <Svg>
      <Defs />
      <GlowPath d="M960 -40 L960 540" draw={p(t, 2.6, 3, inn)} w={4} opacity={1 - p(t, 3.1, 3.5)} />
      {t < 3.3 && <g opacity={1 - p(t, 3.02, 3.3)}><Node x={960} y={y} r={12 + 10 * drop} k={p(t, 2.6, 2.7)} /></g>}
      {t >= 3 && <circle cx={960} cy={540} r={250 + p(t, 3.05, 3.9, out) * 520} fill="none" stroke={C.gold}
        strokeWidth={3} opacity={0.5 * (1 - p(t, 3.05, 3.8))} />}
      <g transform={`translate(960 540) scale(${mix(0.04, 1, p(t, 3, 3.5, snap)) * mix(1, 1.05, p(t, 3.5, 6))})`}
        opacity={p(t, 2.98, 3.06)}>
        <Reticle t={t} k={k} flare={p(t, 3.2, 3.9)} pulse={pulse} />
      </g>
    </Svg>
  );
};

/** Line graph that spans the reticle shot and the desk shot, so the whip-pan has something to follow. */
export const WhipLine = () => {
  const t = useT();
  return (
    <Svg style={{opacity: 1 - p(t, 6.15, 6.45)}}>
      <Defs />
      <GlowPath w={5} draw={p(t, 5.3, 6.25, inOut)}
        d="M1240 700 L1420 610 L1540 660 L1760 500 L1900 545 L2150 390 L2290 430 L2620 250 L2780 285 L3060 150" />
    </Svg>
  );
};

/* ---------- 6-9 s: designer at the desk ---------- */
const BOKEH = [
  [1120, 190, 95, 1], [1235, 330, 60, 0], [1610, 170, 120, 1], [1745, 330, 80, 0], [1820, 560, 105, 1],
  [1010, 420, 62, 0], [1660, 500, 55, 1], [1085, 620, 72, 1], [1505, 105, 55, 0], [880, 240, 48, 0], [1790, 90, 60, 0], [780, 520, 36, 1],
];
export const BODY = 'M1062 905 C1050 770 1092 672 1200 622 C1262 594 1312 580 1330 540 L1470 540 C1488 580 1538 594 1600 622 C1708 672 1750 770 1738 905 Z';
export const HOOD = 'M1400 212 C1496 212 1548 302 1546 412 C1544 500 1512 566 1474 612 C1446 644 1354 644 1326 612 C1288 566 1256 500 1254 412 C1252 302 1304 212 1400 212 Z';
export const OPEN = 'M1400 268 C1462 268 1494 334 1492 414 C1490 492 1452 566 1400 592 C1348 566 1310 492 1308 414 C1306 334 1338 268 1400 268 Z';
export const FACE = 'M1400 312 C1446 312 1466 356 1464 412 C1462 462 1444 500 1424 522 C1410 536 1390 536 1376 522 C1356 500 1338 462 1336 412 C1334 356 1354 312 1400 312 Z';
export const ARM_L = 'M1062 905 C1050 850 1072 800 1122 790 C1190 778 1290 800 1366 806 C1384 826 1384 862 1370 884 C1290 902 1180 926 1106 930 C1080 930 1066 922 1062 905 Z';
export const ARM_R = 'M1738 905 C1750 850 1728 800 1678 790 C1610 778 1510 800 1434 806 C1416 826 1416 862 1430 884 C1510 902 1620 926 1694 930 C1720 930 1734 922 1738 905 Z';

export const SceneDesk = () => {
  const t = useT();
  const d = p(t, 5.8, 9.2, (x) => x);
  const breath = Math.sin(t * 2) * 1.6;
  const flick = 0.92 + 0.08 * Math.sin(t * 3.1);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 50% 75% at 74% 42%, #123629 0%, #08201a 40%, #030f0c 78%, #020b08 100%)'}}>
      <Svg style={{scale: String(mix(1, 1.05, d)), transformOrigin: '1400px 560px'}}>
        <Defs />
        <defs>
          <linearGradient id="cloth" x1="0" x2="1"><stop offset="0" stopColor="#0d2a23" /><stop offset=".4" stopColor="#071411" />
            <stop offset=".75" stopColor="#0b1310" /><stop offset="1" stopColor="#2a210b" /></linearGradient>
          <linearGradient id="sleeve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#132a23" /><stop offset="1" stopColor="#050d0b" /></linearGradient>
          <linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="1060" x2="1740" y1="0" y2="0">
            <stop offset="0" stopColor="#4fc79f" stopOpacity=".85" /><stop offset=".38" stopColor="#4fc79f" stopOpacity=".12" />
            <stop offset=".58" stopColor={C.gold} stopOpacity=".25" /><stop offset="1" stopColor="#ffd75a" /></linearGradient>
          <linearGradient id="faceG" x1="0" x2="1"><stop offset="0" stopColor="#0c211b" /><stop offset=".5" stopColor="#060d0b" />
            <stop offset=".82" stopColor="#231b0b" /><stop offset="1" stopColor="#7a5a17" /></linearGradient>
          <linearGradient id="desk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0c211b" /><stop offset=".5" stopColor="#050f0c" /><stop offset="1" stopColor="#020806" /></linearGradient>
          <linearGradient id="deskEdge"><stop offset="0" stopColor={C.gold} stopOpacity="0" /><stop offset=".5" stopColor={C.gold} stopOpacity=".12" />
            <stop offset=".82" stopColor={C.gold} stopOpacity=".85" /><stop offset="1" stopColor={C.gold} stopOpacity=".2" /></linearGradient>
          <radialGradient id="bokA"><stop offset="0" stopColor="#f0a030" stopOpacity=".42" /><stop offset=".8" stopColor="#f0a030" stopOpacity=".34" /><stop offset="1" stopColor="#f0a030" stopOpacity="0" /></radialGradient>
          <radialGradient id="bokT"><stop offset="0" stopColor="#38b08c" stopOpacity=".34" /><stop offset=".8" stopColor="#38b08c" stopOpacity=".3" /><stop offset="1" stopColor="#38b08c" stopOpacity="0" /></radialGradient>
          <clipPath id="openC"><path d={OPEN} /></clipPath>
        </defs>
        {BOKEH.map(([x, y, r, a], i) => (
          <circle key={i} cx={x + (d - 0.5) * (30 + r * 0.7) + Math.sin(t + i) * 5} cy={y + Math.cos(t * 0.8 + i) * 6} r={r}
            fill={a ? 'url(#bokA)' : 'url(#bokT)'} opacity={(0.5 + 0.3 * Math.sin(t * 1.3 + i * 2)) * (x < 1000 ? 0.4 : 0.9)} />
        ))}
        <Glow x={1640} y={520} r={420} color="amber" o={0.45 * flick} />

        <g transform={`translate(0 ${breath})`}>
          <path d={BODY} fill="url(#cloth)" stroke="url(#rim)" strokeWidth={3.5} />
          <path d="M1330 640 C1296 700 1268 760 1256 830 M1470 640 C1504 700 1532 760 1544 830" fill="none" stroke={C.gold} strokeWidth={2.2} opacity={0.6} />
          <path d="M1400 640 V830" stroke={C.gold} strokeWidth={2} opacity={0.35} />
          <path d={HOOD} fill="url(#cloth)" stroke="url(#rim)" strokeWidth={4} />
          <path d="M1400 212 C1388 232 1386 250 1400 268" fill="none" stroke={C.gold} strokeWidth={2} opacity={0.5} />
          <path d={OPEN} fill="#020705" />
          <g clipPath="url(#openC)">
            <path d="M1352 500 H1448 V620 H1352 Z" fill="#060e0b" />
            <path d={FACE} fill="url(#faceG)" />
            <ellipse cx={1396} cy={330} rx={104} ry={82} fill="#020705" opacity={0.75} />
          </g>
          <path d={OPEN} fill="none" stroke={C.gold} strokeWidth={2.6} opacity={0.75} />
          <path d="M1364 606 C1358 650 1362 690 1356 726 M1436 606 C1442 650 1438 690 1444 726" fill="none" stroke={C.gold} strokeWidth={3} opacity={0.85} strokeLinecap="round" />
        </g>

        <rect x={-100} y={872} width={2120} height={320} fill="url(#desk)" />
        <rect x={-100} y={871} width={2120} height={2.5} fill="url(#deskEdge)" />
        <ellipse cx={1400} cy={932} rx={370} ry={26} fill="#010504" opacity={0.8} />
        <path d={ARM_L} fill="url(#sleeve)" stroke="url(#rim)" strokeWidth={3} />
        <path d={ARM_R} fill="url(#sleeve)" stroke="url(#rim)" strokeWidth={3} />
        <path d="M1338 803 C1352 830 1352 862 1342 889 M1462 803 C1448 830 1448 862 1458 889" fill="none" stroke={C.gold} strokeWidth={2.5} opacity={0.75} />
        <g stroke="#020705" strokeWidth={2.5}>
          <path d="M1354 812 C1376 786 1424 786 1446 812 C1458 838 1456 872 1440 894 C1420 908 1380 908 1360 894 C1344 872 1342 838 1354 812 Z" fill="#1b2a22" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={1362 - i * 1.5} y={818 + i * 20} width={46} height={17} rx={8.5} fill="#22342b" transform={`rotate(14 1385 ${826 + i * 20})`} />
              <rect x={1394 + i * 1.5} y={810 + i * 20} width={48} height={17} rx={8.5} fill="#5c4a20" transform={`rotate(-14 1418 ${818 + i * 20})`} />
            </g>
          ))}
          <path d="M1378 806 C1384 790 1402 788 1408 800 C1410 810 1396 816 1384 816 Z" fill="#2a3b30" />
          <path d="M1424 806 C1420 790 1402 788 1396 800 C1394 810 1406 816 1418 816 Z" fill="#6b5524" />
        </g>

        <Glow x={1610} y={985} r={260} o={0.42 * flick} />
        <path d="M1524 958 Q1530 948 1542 948 L1712 960 Q1726 962 1722 974 L1698 1026 Q1692 1036 1678 1035 L1494 1018 Q1480 1016 1486 1004 Z" fill="#010403" transform="translate(0 9)" />
        <path d="M1524 958 Q1530 948 1542 948 L1712 960 Q1726 962 1722 974 L1698 1026 Q1692 1036 1678 1035 L1494 1018 Q1480 1016 1486 1004 Z" fill="#07130f" stroke="#ffd75a" strokeWidth={3.5} />
        <path d="M1534 962 L1706 974 L1684 1022 L1500 1006 Z" fill={C.teal} opacity={0.22 + 0.08 * flick} />
        <path d="M1534 962 L1590 966 L1552 1010 L1500 1006 Z" fill={C.white} opacity={0.07} />
      </Svg>
      <Svg>
        <line x1={1800} x2={1800} y1={200} y2={880} stroke={C.white} strokeWidth={1.5} opacity={0.4} />
        {new Array(35).fill(0).map((_, i) => (
          <line key={i} x1={1800} x2={1800 - (i % 5 ? 9 : 20)} y1={200 + i * 20} y2={200 + i * 20} stroke={i % 5 ? C.teal : C.white} strokeWidth={2} opacity={0.7} />
        ))}
        <path d={`M1784 ${mix(760, 330, p(t, 6, 9))} l-16 -9 v18 z`} fill={C.gold} />
      </Svg>
    </AbsoluteFill>
  );
};

/* ---------- 9-12 s: three cards ---------- */
export const PHONE = {x: 1190, y: 480, w: 372, h: 730, ry: -24, rx: 10, rz: 7};
const Block: React.FC<{x: number; y: number; w: number; h: number; r?: number; c?: string; o?: number; s?: React.CSSProperties}> = ({
  x, y, w, h, r = 12, c = C.teal, o = 1, s,
}) => <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: c, opacity: o, ...s}} />;

const CardUi: React.FC<{i: number; t: number}> = ({i, t}) => {
  const g = p(t, 10.6 - i * 0.5, 11.3 - i * 0.5, out);
  if (i === 0) return <>
    <Block x={30} y={32} w={320} h={190} r={20} c="linear-gradient(135deg,#2C7C61,#1b5543)" />
    <Block x={62} y={150} w={150 * g} h={14} c={C.white} o={0.9} /><Block x={62} y={176} w={96 * g} h={10} c={C.white} o={0.45} />
    <Block x={282} y={56} w={44} h={44} r={22} c={C.gold} />
    {[0, 1, 2].map((j) => <Block key={j} x={30} y={250 + j * 60} w={320 * p(t, 10.65 + j * 0.1, 11.2 + j * 0.1, out)} h={42} r={14} c="#17493a" />)}
    <Block x={44} y={264} w={14} h={14} r={7} c={C.gold} /><Block x={44} y={324} w={14} h={14} r={7} c={C.teal} /><Block x={44} y={384} w={14} h={14} r={7} c={C.teal} />
  </>;
  if (i === 1) return <>
    <Block x={30} y={32} w={150} h={18} c={C.edge} o={0.85} /><Block x={30} y={62} w={90} h={12} c={C.edge} o={0.4} />
    <Block x={306} y={30} w={44} h={44} r={22} c={C.edge} />
    <Block x={30} y={106} w={320} h={226} r={22} c={C.edge} o={0.94} />
    {[0.42, 0.62, 0.5, 0.82, 1].map((h, j) => <Block key={j} x={58 + j * 55} y={306 - 170 * h * g} w={36} h={170 * h * g} r={10} c={j === 4 ? C.gold : C.teal} />)}
    <Block x={30} y={362} w={320} h={66} r={33} c={C.edge} /><Block x={290} y={375} w={40} h={40} r={20} c={C.white} />
  </>;
  return <>
    <svg style={{position: 'absolute', left: 90, top: 32}} width={200} height={200} viewBox="-100 -100 200 200">
      <circle r={78} fill="none" stroke="#17493a" strokeWidth={20} />
      <circle r={78} fill="none" stroke={C.gold} strokeWidth={20} strokeLinecap="round" pathLength={1} strokeDasharray={`${0.01 + 0.77 * g} 2`} transform="rotate(-90)" />
      <circle r={24} fill={C.white} />
    </svg>
    {[0, 1, 2, 3].map((j) => <Block key={j} x={30 + (j % 2) * 168} y={256 + Math.floor(j / 2) * 92} w={152} h={76} r={18} c={j === 3 ? C.gold : '#17493a'} />)}
    {[0, 1, 2].map((j) => <Block key={j} x={50 + (j % 2) * 168} y={288 + Math.floor(j / 2) * 92} w={80} h={12} c={C.teal} />)}
    <Block x={218} y={380} w={80} h={12} c={C.edge} />
  </>;
};

export const SceneCards = () => {
  const t = useT();
  const m = p(t, 11.55, 12, inOut);
  const pg = 1 - 0.5 * p(t, 9.65, 10) - 0.5 * p(t, 10.15, 10.5);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{perspective: 1800, perspectiveOrigin: `${PHONE.x}px ${PHONE.y}px`}}>
        {[0, 1, 2].map((i) => {
          const at = 10.5 - i * 0.5;
          const k = p(t, at - 0.32, at + 0.06, snap);
          const beat = 0.35 * hit(t, at, 0.5) + 0.25 * (hit(t, 11, 0.4) + hit(t, 11.5, 0.4));
          const mid = i === 1;
          const w = mid ? mix(380, PHONE.w, m) : 380;
          const h = mid ? mix(460, PHONE.h, m) : 460;
          const cx = 500 + i * 460 + (mid ? (PHONE.x - 960) * m : (i - 1) * 1000 * m);
          const cy = mid ? mix(470, PHONE.y, m) : 470;
          return (
            <div key={i} style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: mix(34, mid ? 54 : 34, m),
              overflow: 'hidden', opacity: p(t, at - 0.3, at - 0.12),
              background: mid ? (m > 0 ? `color-mix(in srgb, #071f17 ${Math.min(100, m * 140)}%, ${C.gold})` : C.gold) : '#0d3529',
              border: `2.5px solid ${mid ? C.gold : 'rgba(245,197,24,.55)'}`,
              boxShadow: `0 30px 60px rgba(0,0,0,.4), 0 0 ${36 + beat * 90}px rgba(245,197,24,${0.14 + beat * 0.6})`,
              transform: `translateY(${(1 - k) * (i % 2 ? -420 : 420)}px) ${mid ? `rotateY(${PHONE.ry * m}deg) rotateX(${PHONE.rx * m}deg) rotateZ(${PHONE.rz * m}deg)` : ''} scale(${1 + beat * 0.05})`}}>
              <div style={{opacity: mid ? 1 - p(t, 11.5, 11.75) : 1}}><CardUi i={i} t={t} /></div>
            </div>
          );
        })}
      </AbsoluteFill>
      <Svg style={{opacity: p(t, 9.2, 9.5) * (1 - p(t, 11.6, 11.9))}}>
        <Defs />
        <rect x={500} y={860} width={920} height={6} rx={3} fill={C.teal} opacity={0.55} />
        {[0, 1, 2].map((i) => <circle key={i} cx={500 + i * 460} cy={863} r={7 + 7 * hit(t, 10.5 - i * 0.5)} fill={t >= 10.5 - i * 0.5 ? C.gold : C.teal} />)}
        <ellipse cx={500 + 920 * pg} cy={863} rx={150} ry={34} fill="url(#glow-white)" opacity={0.5} />
        <rect x={420 + 920 * pg} y={858} width={160} height={10} rx={5} fill={C.white} />
      </Svg>
    </AbsoluteFill>
  );
};

/* ---------- 12-15 s: phone assembly ---------- */
// x, y, w, h, radius, colour, from-x, from-y, time
export const UI: [number, number, number, number, number, string, number, number, number][] = [
  [28, 58, 150, 20, 10, C.white, -420, 0, 12.25],
  [28, 88, 96, 12, 6, C.teal, -420, 0, 12.32],
  [296, 54, 48, 48, 24, C.gold, 380, -60, 12.4],
  [28, 128, 316, 178, 24, 'linear-gradient(135deg,#2C7C61,#174f3e)', 520, 0, 12.55],
  [52, 238, 130, 14, 7, C.white, 420, 0, 12.8],
  [52, 262, 84, 10, 5, '#8fd3bb', 420, 0, 12.86],
  [28, 326, 150, 128, 22, '#13402f', -460, 60, 13.0],
  [194, 326, 150, 128, 22, C.gold, 460, 60, 13.12],
  [48, 346, 36, 36, 18, C.teal, -300, 0, 13.2],
  [214, 346, 36, 36, 18, C.edge, 300, 0, 13.26],
  [48, 414, 90, 12, 6, C.teal, -300, 0, 13.3],
  [214, 414, 90, 12, 6, C.edge, 300, 0, 13.36],
  [28, 474, 316, 50, 16, '#13402f', 0, 320, 13.5],
  [28, 536, 316, 50, 16, '#13402f', 0, 320, 13.6],
  [44, 490, 18, 18, 9, C.gold, 0, 300, 13.62],
  [76, 493, 150, 12, 6, C.teal, 0, 300, 13.62],
  [44, 552, 18, 18, 9, C.teal, 0, 300, 13.72],
  [76, 555, 110, 12, 6, C.teal, 0, 300, 13.72],
  [28, 610, 316, 60, 30, C.gold, 0, 380, 14.0],
  [126, 634, 120, 12, 6, C.edge, 0, 380, 14.05],
  [126, 698, 120, 6, 3, C.white, 0, 200, 14.15],
];

export const ScenePhone = () => {
  const t = useT();
  const frame = p(t, 12, 12.7, out);
  const load = p(t, 12.3, 14.6);
  const done = hit(t, 14.6, 0.5);
  const sway = Math.sin((t - 12) * 1.1) * p(t, 12.2, 13.2);
  return (
    <AbsoluteFill>
      <Svg><Defs /><Glow x={PHONE.x} y={PHONE.y} r={620} color="teal" o={0.35 * frame} /><Glow x={PHONE.x} y={PHONE.y + 60} r={520} o={0.22 * frame + done * 0.4} /></Svg>
      <AbsoluteFill style={{perspective: 1800, perspectiveOrigin: `${PHONE.x}px ${PHONE.y}px`}}>
        <div style={{position: 'absolute', left: PHONE.x - PHONE.w / 2, top: PHONE.y - PHONE.h / 2, width: PHONE.w, height: PHONE.h, transformStyle: 'preserve-3d',
          transform: `rotateY(${PHONE.ry + sway * 5}deg) rotateX(${PHONE.rx - sway * 2}deg) rotateZ(${PHONE.rz}deg)`}}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{position: 'absolute', inset: -9, borderRadius: 62, border: `2px solid ${i === 5 ? C.gold : C.teal}`, opacity: frame * (i === 5 ? 0.7 : 0.5),
              transform: `translateZ(${-i * 8 * frame}px)`, background: i === 5 ? 'rgba(3,20,14,.7)' : undefined}} />
          ))}
          <div style={{position: 'absolute', inset: 0, borderRadius: 54, background: '#071f17', border: `2.5px solid ${C.gold}`, overflow: 'hidden', boxSizing: 'border-box'}}>
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,.07) 0 28%, transparent 28.3%)'}} />
          </div>
          <div style={{position: 'absolute', inset: -9, borderRadius: 62, border: `3px solid ${C.white}`, opacity: frame * 0.85, boxShadow: `0 0 ${40 + done * 80}px rgba(245,197,24,${0.25 + done * 0.5})`}} />
          <div style={{position: 'absolute', left: PHONE.w / 2 - 44, top: 18, width: 88, height: 22, borderRadius: 11, background: C.edge, border: `1.5px solid ${C.teal}`, opacity: frame}} />
          {UI.map(([x, y, w, h, r, c, fx, fy, at], i) => {
            const k = p(t, at - 0.1, at + 0.4, out);
            return k > 0 ? <div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: c, opacity: Math.min(1, k * 1.6),
              transform: `translate3d(${fx * (1 - k)}px, ${fy * (1 - k)}px, ${10 + (1 - k) * 260}px)`,
              boxShadow: h > 40 ? '0 10px 24px rgba(0,0,0,.35)' : undefined}} /> : null;
          })}
        </div>
      </AbsoluteFill>
      <Svg>
        <Ruler y={945} k={p(t, 12, 12.7, out)} />
        <g opacity={p(t, 12.1, 12.4)}>
          <rect x={220} y={962} width={1480} height={14} rx={7} fill={C.teal} opacity={0.35} />
          <rect x={210} y={952} width={1480 * load + 20} height={34} rx={17} fill={C.gold} opacity={0.12 + done * 0.3} />
          <rect x={220} y={962} width={Math.max(14, 1480 * load)} height={14} rx={7} fill={C.gold} />
          <Glow x={220 + 1480 * load} y={969} r={70 + done * 130} color="white" />
          <circle cx={220 + 1480 * load} cy={969} r={9} fill={C.white} />
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

/* ---------- 15-18 s: growth curve ---------- */
const GROW = 'M150 930 C620 900 900 800 1120 600 C1300 436 1420 250 1720 180';
const GROW_LEN = getLength(GROW);
const NODES = [[0.4, 16], [0.7, 16.5], [1, 17]].map(([f, at]) => ({...pointAt(GROW, GROW_LEN * f), at}));

export const SceneGrowth = () => {
  const t = useT();
  // Linear between the pings, so the head passes each node exactly on its beat.
  const draw = t < 16 ? 0.4 * p(t, 15, 16, (x) => 1 - (1 - x) ** 1.4) : t < 16.5 ? mix(0.4, 0.7, (t - 16) / 0.5) : mix(0.7, 1, p(t, 16.5, 17, (x) => 1 - (1 - x) ** 1.3));
  const head = pointAt(GROW, GROW_LEN * draw);
  const z = p(t, 17.5, 18.02, inn);
  const cam = p(t, 15, 17.4);
  const end = NODES[2];
  const s = mix(mix(1.12, 1, cam), 5, z);
  const fx = mix(960, end.x, p(t, 17.35, 17.84));
  const fy = mix(540 + (1 - cam) * -40, end.y, p(t, 17.35, 17.84));
  return (
    <AbsoluteFill style={{opacity: 1 - p(t, 17.86, 18)}}>
      <Svg>
        <Defs />
        <defs>
          <linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={C.gold} stopOpacity=".1" /><stop offset=".7" stopColor={C.gold} stopOpacity="0" /></linearGradient>
          <clipPath id="reveal"><rect x={0} y={-400} width={head.x} height={1600} /></clipPath>
        </defs>
        <g transform={`translate(960 540) scale(${s}) translate(${-fx} ${-fy})`}>
          {[0, 1, 2].map((l) => (
            <g key={l} transform={`translate(${l * 90 - (1 - cam) * l * 60} ${-l * 70 + (1 - cam) * (l + 1) * 130}) skewX(-18)`} opacity={(0.34 - l * 0.08) * p(t, 15, 15.7)}
              fill={C.teal} stroke="#3fa883" strokeWidth={1.4}>
              {new Array(24).fill(0).map((_, i) => {
                const c = i % 8, r = Math.floor(i / 8);
                return <rect key={i} x={260 + c * 230} y={210 + r * 250} width={200} height={220} rx={18} fillOpacity={(c + r + l) % 3 === 0 ? 0.28 : 0.04} />;
              })}
            </g>
          ))}
          <path d={`${GROW} V1300 H150 Z`} fill="url(#area)" opacity={1 - p(t, 17.3, 17.7)} clipPath="url(#reveal)" />
          <GlowPath d={GROW} draw={draw} w={8} glow={1.2} />
          {t > 15.05 && t < 17.05 && <Glow x={head.x} y={head.y} r={130} color="white" />}
          {NODES.map((n) => (
            <g key={n.at}>
              {t > n.at && <line x1={n.x} x2={n.x} y1={n.y} y2={n.y + (1000 - n.y) * p(t, n.at, n.at + 0.5, out)} stroke={C.white} strokeWidth={1.5} strokeDasharray="4 10" opacity={0.4} />}
              {t > n.at && <circle cx={n.x} cy={n.y} r={20 + 110 * p(t, n.at, n.at + 0.7, out)} fill="none" stroke={C.gold} strokeWidth={3} opacity={1 - p(t, n.at, n.at + 0.7)} />}
              <Node x={n.x} y={n.y} r={15} k={p(t, n.at - 0.03, n.at + 0.3, snap)} />
            </g>
          ))}
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

/* ---------- 18-20 s: end lock ---------- */
export const SceneEnd = () => {
  const t = useT();
  return (
    <Svg>
      <Defs />
      {t >= 18 && <circle cx={960} cy={540} r={250 + p(t, 18, 18.9, out) * 620} fill="none" stroke={C.gold} strokeWidth={3} opacity={0.6 * (1 - p(t, 18, 18.8))} />}
      <Glow x={960} y={820} r={520} o={0.3 * p(t, 18, 18.6)} />
      <g transform={`translate(960 540) scale(${mix(0.12, 1, p(t, 17.82, 18.06, snap))})`} opacity={p(t, 17.82, 17.88)}>
        <Reticle t={t} k={p(t, 17.8, 18.15, out)} flare={p(t, 17.95, 18.4)} pulse={1.2 * hit(t, 18, 0.9)} />
      </g>
    </Svg>
  );
};
