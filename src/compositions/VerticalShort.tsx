import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CinematicBackdrop} from '../components/CinematicBackdrop';
import {AnimatedTitle} from '../components/AnimatedTitle';

export interface VerticalShortProps {
  title: string;
  subtitle: string;
  badge?: string;
}

export const VerticalShort: React.FC<VerticalShortProps> = ({
  title,
  subtitle,
  badge,
}) => {
  return (
    <AbsoluteFill>
      <CinematicBackdrop accentPrimary="#06b6d4" accentSecondary="#6366f1" />
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AnimatedTitle
          title={title}
          subtitle={subtitle}
          badge={badge}
          fontSize={76}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
