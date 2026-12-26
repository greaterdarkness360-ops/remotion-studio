import React, {useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {createFighterRig} from '../fight3d/characterRig';
import {buildFightEnvironment} from '../fight3d/environment';
import {
  FightSceneRefs,
  KEYFRAMES,
  updateFightScene,
} from '../fight3d/sceneTimeline';

const SpeedLinesOverlay: React.FC<{opacity: number; frame: number}> = ({
  opacity,
  frame,
}) => {
  if (opacity <= 0.01) return null;
  const rot = (frame * 37) % 360;
  return (
    <AbsoluteFill
      style={{
        opacity,
        pointerEvents: 'none',
        mixBlendMode: 'screen',
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1280 720"
        preserveAspectRatio="none"
      >
        <g transform={`translate(640 360) rotate(${rot})`}>
          {Array.from({length: 28}).map((_, i) => {
            const a = (i / 28) * Math.PI * 2;
            const r1 = 230 + ((i * 73 + frame * 19) % 130);
            const r2 = 760;
            const x1 = Math.cos(a) * r1;
            const y1 = Math.sin(a) * r1;
            const x2 = Math.cos(a) * r2;
            const y2 = Math.sin(a) * r2;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i % 3 === 0 ? '#fef08a' : '#ffffff'}
                strokeWidth={i % 4 === 0 ? 3.5 : 1.6}
                strokeOpacity={0.65}
              />
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const RooftopDuel3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const refsRef = useRef<{
    renderer: THREE.WebGLRenderer;
    sceneRefs: FightSceneRefs;
  } | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!refsRef.current) {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height, false);
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 150);

      const env = buildFightEnvironment(scene);
      const char1 = createFighterRig({preset: 'suit_blonde'});
      const char2 = createFighterRig({preset: 'yellow_black'});
      scene.add(char1.root);
      scene.add(char2.root);

      refsRef.current = {
        renderer,
        sceneRefs: {scene, camera, char1, char2, env},
      };
    }

    const {renderer, sceneRefs} = refsRef.current;
    updateFightScene(sceneRefs, frame);
    renderer.render(sceneRefs.scene, sceneRefs.camera);
  }, [frame, width, height]);

  // Active subtitle
  let speaker: string | null = null;
  let speakerColor = '#60a5fa';
  let subtitle = '';
  let subOpacity = 0;

  if (frame >= KEYFRAMES.c1DialogueStart && frame <= KEYFRAMES.c1DialogueEnd + 6) {
    speaker = 'PRIA BERJAS HITAM';
    speakerColor = '#60a5fa';
    subtitle = '“Aku yang kesana, atau aku yang harus menyeretmu kesini?”';
    subOpacity = Math.min(
      interpolate(frame, [KEYFRAMES.c1DialogueStart, KEYFRAMES.c1DialogueStart + 8], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }),
      interpolate(frame, [KEYFRAMES.c1DialogueEnd - 4, KEYFRAMES.c1DialogueEnd + 6], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );
  } else if (
    frame >= KEYFRAMES.c2DialogueStart &&
    frame <= KEYFRAMES.c2DialogueEnd + 6
  ) {
    speaker = 'PRIA BERKEMEJA KUNING';
    speakerColor = '#facc15';
    subtitle = '“Tidak usah repot-repot, aku datang padamu!”';
    subOpacity = Math.min(
      interpolate(frame, [KEYFRAMES.c2DialogueStart, KEYFRAMES.c2DialogueStart + 8], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }),
      interpolate(frame, [KEYFRAMES.c2DialogueEnd - 4, KEYFRAMES.c2DialogueEnd + 6], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    );
  }

  // Impact flashes (landing + parry)
  const landFlash =
    frame >= KEYFRAMES.impactFrame && frame <= KEYFRAMES.impactFrame + 5
      ? interpolate(frame, [KEYFRAMES.impactFrame, KEYFRAMES.impactFrame + 5], [0.65, 0])
      : 0;
  const parryFlash =
    frame >= KEYFRAMES.parryFrame && frame <= KEYFRAMES.parryFrame + 6
      ? interpolate(frame, [KEYFRAMES.parryFrame, KEYFRAMES.parryFrame + 6], [0.85, 0])
      : 0;
  const flashOpacity = Math.max(landFlash, parryFlash);

  // Anime speed lines during 5m leap & dash-punch!
  const leapLines =
    frame >= KEYFRAMES.leapTakeoff && frame < KEYFRAMES.impactFrame
      ? 0.42
      : 0;
  const dashLines =
    frame >= KEYFRAMES.dashStart + 8 && frame < KEYFRAMES.parryFrame + 10
      ? interpolate(
          frame,
          [KEYFRAMES.dashStart + 8, KEYFRAMES.parryFrame, KEYFRAMES.parryFrame + 10],
          [0.25, 0.72, 0]
        )
      : 0;
  const speedOpacity = Math.max(leapLines, dashLines);

  // Subtle fade in/out
  const fadeIn = interpolate(frame, [0, 12], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(frame, [KEYFRAMES.endFrame - 20, KEYFRAMES.endFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#07090f'}}>
      <Audio src={staticFile('audio/fight_audio.wav')} />

      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{width: '100%', height: '100%', display: 'block'}}
      />

      {/* Dramatic anime speed lines */}
      <SpeedLinesOverlay opacity={speedOpacity} frame={frame} />

      {/* Crisp impact flash */}
      {flashOpacity > 0.01 ? (
        <AbsoluteFill
          style={{
            backgroundColor: parryFlash > landFlash ? '#fef9c3' : '#f8fafc',
            opacity: flashOpacity,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* Cinematic letterbox bars */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 54,
          backgroundColor: '#05070b',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 54,
          backgroundColor: '#05070b',
        }}
      />

      {/* Subtitles */}
      {subtitle && subOpacity > 0.02 ? (
        <div
          style={{
            position: 'absolute',
            left: 60,
            right: 60,
            bottom: 72,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: subOpacity,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.18em',
              color: speakerColor,
              textShadow: '0 2px 10px rgba(0,0,0,0.95)',
              marginBottom: 6,
            }}
          >
            {speaker}
          </span>
          <div
            style={{
              padding: '10px 26px',
              borderRadius: 8,
              backgroundColor: 'rgba(5, 7, 13, 0.72)',
              border: `1px solid ${speakerColor}55`,
              fontSize: 28,
              fontWeight: 600,
              color: '#f8fafc',
              textAlign: 'center',
              textShadow: '0 2px 12px rgba(0,0,0,0.8)',
            }}
          >
            {subtitle}
          </div>
        </div>
      ) : null}

      {/* Subtle end fade / opening fade */}
      {Math.max(fadeIn, fadeOut) > 0.01 ? (
        <AbsoluteFill
          style={{
            backgroundColor: '#000',
            opacity: Math.max(fadeIn, fadeOut),
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
