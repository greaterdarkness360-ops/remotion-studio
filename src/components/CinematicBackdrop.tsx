import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

interface CinematicBackdropProps {
  accentPrimary?: string;
  accentSecondary?: string;
}

export const CinematicBackdrop: React.FC<CinematicBackdropProps> = ({
  accentPrimary = '#3b82f6',
  accentSecondary = '#8b5cf6',
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  const shiftX = interpolate(frame, [0, durationInFrames], [-8, 8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shiftY = interpolate(frame, [0, durationInFrames], [5, -5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const glowScale = interpolate(frame, [0, durationInFrames], [1, 1.18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #05070e 0%, #0d1324 55%, #070a14 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Moving ambient light orbs */}
      <div
        style={{
          position: 'absolute',
          width: '65%',
          height: '65%',
          left: `${10 + shiftX}%`,
          top: `${-15 + shiftY}%`,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentPrimary}44 0%, transparent 70%)`,
          transform: `scale(${glowScale})`,
          filter: 'blur(60px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '60%',
          height: '60%',
          right: `${5 - shiftX}%`,
          bottom: `${-20 - shiftY}%`,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentSecondary}38 0%, transparent 70%)`,
          transform: `scale(${glowScale})`,
          filter: 'blur(60px)',
        }}
      />

      {/* Subtle cinematic vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at center, transparent 42%, rgba(0,0,0,0.68) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
