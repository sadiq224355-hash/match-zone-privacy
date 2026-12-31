import {Composition} from 'remotion';
import {NeonPromo} from './NeonPromo';
import {Promo} from './Promo';

const FPS = 60;

export const Root = () => (
  <>
  <Composition
    id="Promo"
    component={Promo}
    width={1920}
    height={1080}
    fps={FPS}
    durationInFrames={21.5 * FPS}
    // Put a recording in public/voiceover.mp3 and set this to true to mix it in.
    defaultProps={{text: true, voiceover: false}}
  />
  <Composition
    id="NeonVertical"
    component={NeonPromo}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={21.5 * FPS}
    defaultProps={{voiceover: false}}
  />
  </>
);
