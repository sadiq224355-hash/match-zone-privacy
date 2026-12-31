# Promo video (Remotion)

21.5 s, 1920x1080, 60 fps, Arabic titles (`src/Titles.tsx`; set `text: false` in `src/Root.tsx` for a clean version). All picture and sound is generated from code.

```bash
npm install
npm run studio   # preview and edit
npm run render   # writes out/promo.mp4
npm run audio    # rebuild public/*.wav and grain.png (needs Python + numpy)
```

- Two compositions: `Promo` (16:9, emerald and gold) and `NeonVertical` (9:16, neon violet and blue, `src/NeonPromo.tsx`; `npm run render:neon`).
- `src/scenes.tsx`: the seven scenes. `src/Promo.tsx`: order, transitions, audio.
- Voiceover: save a recording as `public/voiceover.mp3`, set `voiceover: true` in `src/Root.tsx`, render. Music and effects are lowered automatically.

| Time | Voiceover line |
|---|---|
| 0-3 | تصميم التطبيقات مو بس واجهات حلوة... |
| 3-6 | التطبيق القوي يكبّر مشروعك فعلاً! |
| 6-9 | الكل يركّز على الشكل، وينسون الأهم... |
| 9-12 | السر بالنتيجة: سرعة، سلاسة، وتجربة نظيفة. |
| 12-15 | أني أصمّم تطبيقك من أول فكرة لحد ما ينزل بيد كل زبون. |
| 15-18 | تطبيق مرتّب يخلي العميل يرجعلك. |
| 18-21 | جاهز نبدي؟ دزّلي فكرتك بالخاص هسه! |
