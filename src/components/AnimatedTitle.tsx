import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

interface AnimatedTitleProps {
  title: string;
  subtitle: string;
  badge?: string;
  fontSize?: number;
}

export const AnimatedTitle: React.FC<AnimatedTitleProps> = ({
  title,
  subtitle,
  badge,
  fontSize = 84,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const entrance = spring({
    frame,
    fps,
    config: {
      damping: 18,
      stiffness: 90,
      mass: 0.9,
    },
  });

  const subtitleOpacity = interpolate(frame, [15, 38], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const subtitleY = interpolate(frame, [15, 38], [22, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const fadeOut = interpolate(
    frame,
    [durationInFrames - 22, durationInFrames - 2],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const lineWidth = interpolate(frame, [8, 42], [0, 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '0 80px',
        opacity: fadeOut,
      }}
    >
      {badge ? (
        <div
          style={{
            marginBottom: 24,
            padding: '8px 20px',
            borderRadius: 999,
            border: '1px solid rgba(255,255,255,0.2)',
            backgroundColor: 'rgba(255,255,255,0.06)',
            fontSize: Math.max(18, Math.round(fontSize * 0.24)),
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#93c5fd',
            opacity: entrance,
            transform: `translateY(${(1 - entrance) * 16}px)`,
          }}
        >
          {badge}
        </div>
      ) : null}

      <h1
        style={{
          fontSize,
          fontWeight: 800,
          lineHeight: 1.08,
          letterSpacing: '-0.03em',
          color: '#f8fafc',
          textShadow: '0 12px 40px rgba(0,0,0,0.45)',
          opacity: entrance,
          transform: `translateY(${(1 - entrance) * 32}px) scale(${0.96 + entrance * 0.04})`,
        }}
      >
        {title}
      </h1>

      <div
        style={{
          width: lineWidth,
          height: 3,
          marginTop: 28,
          marginBottom: 24,
          borderRadius: 999,
          background: 'linear-gradient(90deg, #3b82f6, #a855f7)',
        }}
      />

      <p
        style={{
          maxWidth: 900,
          fontSize: Math.max(24, Math.round(fontSize * 0.36)),
          lineHeight: 1.45,
          color: '#cbd5e1',
          opacity: subtitleOpacity,
          transform: `translateY(${subtitleY}px)`,
        }}
      >
        {subtitle}
      </p>
    </div>
  );
};
