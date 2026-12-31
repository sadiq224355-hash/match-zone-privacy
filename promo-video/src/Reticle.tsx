import {C, Glow} from './lib';

/** Signature golden ring, radius 250, drawn around the origin. `k` 0..1 assembles it. */
export const Reticle: React.FC<{t: number; k?: number; flare?: number; pulse?: number}> = ({t, k = 1, flare = 1, pulse = 0}) => {
  const ring = (r: number, w: number, dash: string, rot: number, o = 1, color = C.gold) => (
    <circle r={r} fill="none" stroke={color} strokeWidth={w} pathLength={360} strokeDasharray={dash}
      transform={`rotate(${rot})`} opacity={o} />
  );
  const seg = `${Math.max(0.01, 81 * k)} ${90 - 81 * k}`;
  const base = -85.5 - (1 - k) * 120;
  return (
    <g>
      <defs>
        <linearGradient id="flareX">
          <stop offset="0" stopColor={C.gold} stopOpacity="0" /><stop offset=".35" stopColor={C.gold} stopOpacity=".5" />
          <stop offset=".5" stopColor="#fff6cf" /><stop offset=".65" stopColor={C.gold} stopOpacity=".5" />
          <stop offset="1" stopColor={C.gold} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ringGlow">
          <stop offset=".60" stopColor={C.gold} stopOpacity="0" /><stop offset=".73" stopColor={C.gold} stopOpacity=".2" />
          <stop offset="1" stopColor={C.gold} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r={342} fill="url(#ringGlow)" opacity={k * (0.8 + pulse)} />
      {ring(250, 30, seg, base, 0.1 + pulse * 0.15)}
      {ring(250, 19, seg, base, 0.2 + pulse * 0.2)}
      {ring(250, 9, seg, base)}
      {ring(250, 2.5, seg, base, 0.75, '#fff3bd')}
      {ring(222, 1.5, '2 4', -t * 14, 0.5 * k)}
      {ring(292, 3.5, '34 26 8 22', t * 26, 0.85 * k)}
      {ring(312, 1.5, '58 62', -t * 18, 0.6 * k, C.white)}
      {ring(336, 12, '.35 4.65', t * 5, 0.75 * k, C.teal)}
      {[0, 90, 180, 270].map((a) => (
        <g key={a} transform={`rotate(${a})`} opacity={k}>
          <line x1={368 + (1 - k) * 90} x2={430 + (1 - k) * 90} stroke={C.teal} strokeWidth={2.5} />
          <circle cx={446 + (1 - k) * 90} r={4} fill={C.white} />
        </g>
      ))}
      <g opacity={flare * k}>
        <ellipse cy={250} rx={330} ry={95} fill="url(#glow-gold)" opacity={0.75 + pulse * 0.3} />
        <ellipse cy={252} rx={470 + pulse * 200} ry={3} fill="url(#flareX)" />
        <ellipse cy={252} rx={270} ry={11} fill="url(#flareX)" opacity={0.55} />
        <Glow x={0} y={251} r={70} color="white" o={0.6} />
      </g>
    </g>
  );
};
