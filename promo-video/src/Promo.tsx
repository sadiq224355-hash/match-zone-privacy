import {Audio} from '@remotion/media';
import {AbsoluteFill, staticFile, useVideoConfig} from 'remotion';
import {p, Shot, useT, whip} from './lib';
import {SceneCards, SceneCurve, SceneDesk, SceneEnd, SceneGrowth, ScenePhone, SceneReticle, WhipLine} from './scenes';
import {Titles} from './Titles';
import {Background, Brackets, Dust, Finish} from './Stage';

const DIRECTIONAL = 'directional-blur';

/** Moves its children by whole screens; blurs along the direction of travel. */
export const Slide: React.FC<{x?: (t: number) => number; y?: (t: number) => number; children: React.ReactNode}> = ({x = () => 0, y = () => 0, children}) => {
  const t = useT();
  const {width, height} = useVideoConfig();
  const e = 1 / 120;
  const bx = Math.min(70, Math.abs(x(t + e) - x(t - e)) * width * 0.22);
  const by = Math.min(40, Math.abs(y(t + e) - y(t - e)) * height * 0.22);
  const id = `${DIRECTIONAL}-${bx.toFixed(1)}-${by.toFixed(1)}`.replace(/\./g, '_');
  const on = bx > 1 || by > 1;
  return (
    <>
      {on && <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${bx} ${by}`} /></filter></svg>}
      <AbsoluteFill style={{translate: `${x(t) * width}px ${y(t) * height}px`, filter: on ? `url(#${id})` : undefined}}>{children}</AbsoluteFill>
    </>
  );
};

export const pan = (t: number) => p(t, 5.72, 6.22, whip);
export const slide = (t: number) => p(t, 8.78, 9.2, whip);
export const glide = (t: number) => p(t, 14.72, 15.25, whip);

const Voice: React.FC = () => <Audio src={staticFile('voiceover.mp3')} />;

export const Promo: React.FC<{text: boolean; voiceover: boolean}> = ({text, voiceover}) => (
  <AbsoluteFill>
    <Background />
    <Shot name="1 Curve and timeline" from={0} to={3.15}><SceneCurve /></Shot>
    <Shot name="2 Reticle" from={2.55} to={6.3}><Slide x={(t) => -pan(t)}><SceneReticle /></Slide></Shot>
    <Shot name="3 Designer" from={5.7} to={9.25}><Slide x={(t) => 1 - pan(t) - slide(t)}><SceneDesk /></Slide></Shot>
    <Shot name="Whip line" from={5.3} to={7}><Slide x={(t) => -pan(t)}><WhipLine /></Slide></Shot>
    <Shot name="4 Cards" from={8.75} to={12}><Slide x={(t) => 1 - slide(t)}><SceneCards /></Slide></Shot>
    <Shot name="5 Phone" from={12} to={15.3}><Slide y={(t) => glide(t)}><ScenePhone /></Slide></Shot>
    <Shot name="6 Growth" from={14.7} to={18.05}><Slide y={(t) => glide(t) - 1}><SceneGrowth /></Slide></Shot>
    <Shot name="7 End lock" from={17.8} to={21.5}><SceneEnd /></Shot>
    <Dust />
    {text && <Titles />}
    <Brackets />
    <Finish />
    <Audio src={staticFile('music.wav')} volume={voiceover ? 0.45 : 1} />
    <Audio src={staticFile('sfx.wav')} volume={voiceover ? 0.6 : 1} />
    {voiceover && <Voice />}
  </AbsoluteFill>
);
