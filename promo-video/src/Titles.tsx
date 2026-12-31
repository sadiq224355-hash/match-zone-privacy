import {loadFont} from '@remotion/fonts';
import React from 'react';
import {staticFile} from 'remotion';
import {C, inOut, out, p, Shot, useT} from './lib';

const FAMILY = 'Cairo';
const RANGES = {
  arabic: 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC,U+200C-200E',
  latin: 'U+0000-00FF,U+2000-200B,U+2010-206F',
};
for (const [subset, unicodeRange] of Object.entries(RANGES)) {
  for (const weight of ['700', '900']) {
    loadFont({family: FAMILY, url: staticFile(`fonts/cairo-${subset}-${weight}-normal.woff2`), weight, unicodeRange});
  }
}

type Line = {text: string; at: number; size: number; gold?: boolean; weight?: number};

/** Lines of Arabic that rise in word by word. Words are never split: letters must stay joined. */
export const Title: React.FC<{lines: Line[]; x: number; y: number; end: number; align?: 'center' | 'right'; gap?: number; accent?: React.CSSProperties}> = ({
  lines, x, y, end, align = 'center', gap = 1.35, accent,
}) => {
  const t = useT();
  const leave = p(t, end - 0.28, end, inOut);
  return (
    <div dir="rtl" style={{position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontFamily: FAMILY,
      textAlign: align, transform: `translate(${align === 'center' ? -50 : -100}%, -50%) translateY(${-30 * leave}px)`, opacity: 1 - leave}}>
      {lines.map((l) => (
        <div key={l.text} style={{fontSize: l.size, fontWeight: l.weight ?? 900, lineHeight: gap, color: l.gold ? C.gold : C.white,
          textShadow: l.gold && accent ? 'none' : l.gold ? '0 0 38px rgba(245,197,24,.45), 0 4px 18px rgba(0,0,0,.5)' : '0 4px 18px rgba(0,0,0,.6)'}}>
          {l.text.split(' ').map((word, i) => {
            const k = p(t, l.at + i * 0.1, l.at + i * 0.1 + 0.45, out);
            return (
              <React.Fragment key={i}>
                {i > 0 && ' '}
                <span style={{...(l.gold ? accent : undefined), display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 46}px) scale(${0.92 + 0.08 * k})`,
                  filter: k < 0.98 ? `blur(${(1 - k) * 10}px)` : l.gold ? accent?.filter : undefined}}>{word}</span>
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Titles = () => (
  <>
    <Shot name="Text 1" from={0.3} to={2.8}>
      <Title x={960} y={580} end={2.8} lines={[
        {text: 'تصميم التطبيقات', at: 0.4, size: 104},
        {text: 'مو بس واجهات حلوة...', at: 1.1, size: 76, gold: true},
      ]} />
    </Shot>
    <Shot name="Text 2" from={3.2} to={5.8}>
      <Title x={960} y={532} end={5.8} gap={1.3} lines={[
        {text: 'التطبيق القوي', at: 3.4, size: 58},
        {text: 'يكبّر مشروعك', at: 3.9, size: 64, gold: true},
        {text: 'فعلاً!', at: 4.5, size: 82},
      ]} />
    </Shot>
    <Shot name="Text 3" from={6.2} to={8.85}>
      <Title x={940} y={480} end={8.85} align="right" lines={[
        {text: 'الكل يركّز على الشكل،', at: 6.35, size: 74},
        {text: 'وينسون الأهم...', at: 7.4, size: 104, gold: true},
      ]} />
    </Shot>
    <Shot name="Text 4" from={9.1} to={11.65}>
      <Title x={960} y={150} end={11.65} lines={[{text: 'السر بالنتيجة:', at: 9.15, size: 84}]} />
      <Title x={1420} y={778} end={11.65} lines={[{text: 'سرعة', at: 9.45, size: 62, gold: true}]} />
      <Title x={960} y={778} end={11.65} lines={[{text: 'سلاسة', at: 9.95, size: 62, gold: true}]} />
      <Title x={500} y={778} end={11.65} lines={[{text: 'تجربة نظيفة', at: 10.45, size: 62, gold: true}]} />
    </Shot>
    <Shot name="Text 5" from={12.1} to={14.85}>
      <Title x={880} y={480} end={14.85} align="right" lines={[
        {text: 'أني أصمّم تطبيقك', at: 12.2, size: 86, gold: true},
        {text: 'من أول فكرة', at: 12.9, size: 70},
        {text: 'لحد ما ينزل بيد كل زبون', at: 13.5, size: 62},
      ]} />
    </Shot>
    <Shot name="Text 6" from={15.2} to={17.55}>
      <Title x={960} y={300} end={17.55} align="right" lines={[
        {text: 'تطبيق مرتّب', at: 15.3, size: 104},
        {text: 'يخلي العميل يرجعلك', at: 15.95, size: 76, gold: true},
      ]} />
    </Shot>
    <Shot name="Text 7" from={18} to={22}>
      <Title x={960} y={528} end={21.4} gap={1.32} lines={[
        {text: 'جاهز نبدي؟', at: 18.1, size: 76, gold: true},
        {text: 'دزّلي فكرتك', at: 18.6, size: 58},
        {text: 'بالخاص هسه!', at: 18.85, size: 58},
      ]} />
    </Shot>
  </>
);
