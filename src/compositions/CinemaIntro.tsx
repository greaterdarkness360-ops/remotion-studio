import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CinematicBackdrop} from '../components/CinematicBackdrop';
import {AnimatedTitle} from '../components/AnimatedTitle';

export interface CinemaIntroProps {
  title: string;
  subtitle: string;
  badge?: string;
}

export const CinemaIntro: React.FC<CinemaIntroProps> = ({
  title,
  subtitle,
  badge,
}) => {
  return (
    <AbsoluteFill>
      <CinematicBackdrop accentPrimary="#3b82f6" accentSecondary="#a855f7" />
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
          fontSize={92}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
