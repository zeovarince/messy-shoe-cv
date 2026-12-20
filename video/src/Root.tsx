import {Composition} from 'remotion';
import {FPS, TOTAL_FRAMES, TOTAL_SEC} from './data/voTimings';
import {Video} from './Video';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MataKeduaUntukLab"
      component={Video}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};

// TOTAL_SEC = 437.967 detik (7:17.97); total frame 13139 @ 30 fps.
void TOTAL_SEC;
