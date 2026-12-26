import React from 'react';
import {Composition} from 'remotion';
import {CinemaIntro, CinemaIntroProps} from './compositions/CinemaIntro';
import {VerticalShort, VerticalShortProps} from './compositions/VerticalShort';
import {RooftopDuel3D} from './compositions/RooftopDuel3D';
import {FPS, TOTAL_FRAMES} from './fight3d/sceneTimeline';

export const RemotionRoot: React.FC = () => {
  const defaultCinemaProps: CinemaIntroProps = {
    badge: 'Remotion + FFmpeg',
    title: 'Cerita Dimulai di Sini',
    subtitle: 'Template animasi sinematik 16:9 siap dikembangkan dan digabung per adegan.',
  };

  const defaultShortProps: VerticalShortProps = {
    badge: 'Vertical 9:16',
    title: 'Animasi Pendek',
    subtitle: 'Siap untuk Reels, TikTok, dan YouTube Shorts.',
  };

  return (
    <>
      <Composition
        id="RooftopDuel3D"
        component={RooftopDuel3D}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1280}
        height={720}
      />
      <Composition
        id="CinemaIntro"
        component={CinemaIntro as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={defaultCinemaProps as unknown as Record<string, unknown>}
      />
      <Composition
        id="VerticalShort"
        component={VerticalShort as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultShortProps as unknown as Record<string, unknown>}
      />
    </>
  );
};
