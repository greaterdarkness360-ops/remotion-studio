import * as THREE from 'three';
import {FighterRig} from './characterRig';
import {FightEnvironment} from './environment';

export interface FightSceneRefs {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  char1: FighterRig;
  char2: FighterRig;
  env: FightEnvironment;
}

// Frame timeline @ 30fps (total 660 frames = 22.0s)
export const TOTAL_FRAMES = 660;
export const FPS = 30;

export const KEYFRAMES = {
  // Shot 1: Char 1 full body -> dramatic close-up & dialogue
  c1Start: 0,
  c1DialogueStart: 45, // 1.50s
  c1DialogueEnd: 186, // 6.20s
  musicExplosion: 186, // 6.20s ("lalu musik menderu cepat dan kuat")
  // Shot 2: Cut to Char 2 on top of 5m building
  c2Cut: 204, // 6.80s
  c2DialogueStart: 212, // 7.05s
  c2DialogueEnd: 320, // 10.66s
  // Shot 3: Leap from 5m rooftop (camera pulls back wide!)
  leapCrouchStart: 320, // 10.66s
  leapTakeoff: 332, // 11.06s
  impactFrame: 378, // 12.60s (ground crack, crater, huge dust!)
  // Shot 4 & 5: Dust billows, Char 2 dashes out throwing RIGHT punch, camera orbits, Char 1 PARRIES -> dust scatters!
  dashStart: 448, // 14.93s
  punchWindup: 492, // 16.40s
  parryFrame: 522, // 17.40s (exact contact! shockwave + instant dust scatter!)
  dustCleared: 556, // 18.53s (completely clear air!)
  endFrame: 660, // 22.00s
} as const;

const CHAR1_POS_Z = 3.55;
const CHAR2_ROOF_Z = -2.85;
const CHAR2_ROOF_Y = 5.0;
const LANDING_Z = 0.35;
const STRIKE_Z = 2.66; // crisp close-range punch-parry contact!

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smooth(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeInQuad(t: number): number {
  const u = clamp01(t);
  return u * u;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const u = clamp01(t) - 1;
  return 1 + c3 * u * u * u + c1 * u * u;
}

function resetRigPose(rig: FighterRig) {
  rig.hips.position.set(0, 0.94, 0);
  rig.hips.rotation.set(0, 0, 0);
  rig.torso.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.leftShoulder.rotation.set(0, 0, 0.16);
  rig.leftElbow.rotation.set(-0.2, 0, 0);
  rig.rightShoulder.rotation.set(0, 0, -0.16);
  rig.rightElbow.rotation.set(-0.2, 0, 0);
  rig.leftHip.rotation.set(0, 0, 0.06);
  rig.leftKnee.rotation.set(0, 0, 0);
  rig.rightHip.rotation.set(0, 0, -0.06);
  rig.rightKnee.rotation.set(0, 0, 0);
  rig.tie.rotation.set(0, 0, 0);
  rig.mouth.scale.set(1, 0.7, 1);
  rig.leftBrow.rotation.z = 0.20;
  rig.rightBrow.rotation.z = -0.20;
}

function mouthTalkAmount(frame: number, start: number, end: number): number {
  if (frame < start || frame > end) return 0.65;
  const t = (frame - start) / FPS;
  const env = Math.sin(t * 20.0) * 0.5 + 0.5;
  const env2 = Math.sin(t * 9.3 + 1.2) * 0.5 + 0.5;
  return 0.7 + (env * 0.65 + env2 * 0.35) * 2.5;
}

export function updateFightScene(refs: FightSceneRefs, frame: number) {
  const {camera, char1, char2, env} = refs;
  const tSec = frame / FPS;

  resetRigPose(char1);
  resetRigPose(char2);

  // Subtle idle breathing & breeze on both ties
  const breath = Math.sin(tSec * 2.4) * 0.015;
  char1.torso.rotation.x = breath;
  char1.tie.rotation.x = -0.08 - Math.sin(tSec * 3.8) * 0.06;
  char1.tie.rotation.z = Math.sin(tSec * 2.7) * 0.07;
  char2.torso.rotation.x = Math.sin(tSec * 2.6 + 1) * 0.015;
  char2.tie.rotation.x = -0.14 - Math.sin(tSec * 5.2) * 0.12;
  char2.tie.rotation.z = Math.sin(tSec * 4.1) * 0.14;

  // =========================================================================
  // CHAR 1 (Black suit, white shirt, black tie, blonde hair) @ ground (0,0,3.55)
  // Facing -Z (rotation.y = Math.PI) toward building & Char 2
  // =========================================================================
  char1.root.position.set(0, 0, CHAR1_POS_Z);
  char1.root.rotation.set(0, Math.PI, 0);

  // Confident shoulder-width stance
  char1.leftHip.rotation.set(-0.10, 0, 0.08);
  char1.rightHip.rotation.set(0.10, 0, -0.08);
  char1.leftShoulder.rotation.set(0.05, 0, 0.20);
  char1.rightShoulder.rotation.set(0.05, 0, -0.20);
  char1.head.rotation.x = -0.14;
  char1.leftBrow.rotation.z = 0.28;
  char1.rightBrow.rotation.z = -0.28;

  // Dialogue 1 lip-sync & defiant posture
  if (frame >= KEYFRAMES.c1DialogueStart && frame <= KEYFRAMES.c1DialogueEnd) {
    char1.mouth.scale.y = mouthTalkAmount(
      frame,
      KEYFRAMES.c1DialogueStart,
      KEYFRAMES.c1DialogueEnd
    );
    char1.head.rotation.y = Math.sin(tSec * 2.1) * 0.08;
    char1.head.rotation.x = -0.08 + Math.sin(tSec * 3.3) * 0.04;
    const g = smooth(KEYFRAMES.c1DialogueStart + 10, KEYFRAMES.c1DialogueStart + 35, frame) *
      (1 - smooth(KEYFRAMES.c1DialogueEnd - 25, KEYFRAMES.c1DialogueEnd, frame));
    char1.rightShoulder.rotation.set(-0.48 * g, 0, -0.24 - 0.14 * g);
    char1.rightElbow.rotation.set(-0.85 * g, 0, 0);
  }

  // Smirk / stare up fiercely on music surge
  if (frame >= KEYFRAMES.c1DialogueEnd && frame < KEYFRAMES.impactFrame) {
    char1.head.rotation.x = -0.22;
    char1.mouth.scale.set(1.25, 0.55, 1);
  }

  // Brace stance as dust erupts and Char 2 charges
  const braceT = smooth(KEYFRAMES.impactFrame, KEYFRAMES.impactFrame + 18, frame);
  if (braceT > 0) {
    char1.hips.position.y = lerp(0.94, 0.87, braceT);
    char1.torso.rotation.x = lerp(char1.torso.rotation.x, 0.12, braceT);
    char1.leftHip.rotation.set(lerp(-0.10, -0.35, braceT), 0, 0.09);
    char1.leftKnee.rotation.x = lerp(0, 0.44, braceT);
    char1.rightHip.rotation.set(lerp(0.10, 0.28, braceT), 0, -0.09);
    char1.rightKnee.rotation.x = lerp(0, 0.26, braceT);
    char1.leftShoulder.rotation.set(lerp(0.05, -0.75, braceT), 0, lerp(0.20, 0.30, braceT));
    char1.leftElbow.rotation.x = lerp(-0.20, -1.08, braceT);
    char1.rightShoulder.rotation.set(lerp(0.05, -0.52, braceT), 0, lerp(-0.20, -0.34, braceT));
    char1.rightElbow.rotation.x = lerp(-0.20, -1.25, braceT);
    char1.head.rotation.x = -0.06;
  }

  // PARRY! Char 1 snaps LEFT forearm cleanly across at chest height to block Char 2's RIGHT fist!
  const parryRise = smooth(KEYFRAMES.parryFrame - 14, KEYFRAMES.parryFrame, frame);
  if (parryRise > 0) {
    const p = easeOutBack(parryRise);
    char1.torso.rotation.y = lerp(0, -0.35, parryRise);
    char1.torso.rotation.x = lerp(0.12, 0.18, parryRise);
    char1.hips.position.y = lerp(0.87, 0.85, parryRise);

    const recoil = smooth(KEYFRAMES.parryFrame, KEYFRAMES.parryFrame + 16, frame);
    char1.root.position.z = CHAR1_POS_Z + easeOutCubic(recoil) * 0.12;

    // LEFT forearm crosses upward/inward directly intercepting Char 2's right fist!
    char1.leftShoulder.rotation.set(
      lerp(-0.75, -1.42, p),
      lerp(0, 0.42, p),
      lerp(0.30, -0.15, p)
    );
    char1.leftElbow.rotation.set(lerp(-1.08, -1.12, p), 0, lerp(0, -0.45, p));

    // Right arm cocked tight ready to counter
    char1.rightShoulder.rotation.set(lerp(-0.52, 0.42, parryRise), 0, -0.35);
    char1.rightElbow.rotation.x = -1.42;
    char1.head.rotation.y = 0.28 * parryRise;
    char1.head.rotation.x = -0.02;
    char1.leftBrow.rotation.z = 0.34;
    char1.rightBrow.rotation.z = -0.34;
    char1.mouth.scale.set(1.22, 0.85, 1);
  }

  // =========================================================================
  // CHAR 2 (Yellow shirt, black tie, black hair)
  // Rooftop (0, 5.0, -2.85) -> 5m Leap -> Impact (0, 0, 0.35) -> Dash & Right Punch!
  // =========================================================================
  char2.root.rotation.set(0, 0, 0); // facing +Z toward Char 1

  if (frame < KEYFRAMES.leapCrouchStart) {
    // Standing cool on 5m rooftop edge looking down at Char 1
    char2.root.position.set(0, CHAR2_ROOF_Y, CHAR2_ROOF_Z);
    char2.head.rotation.x = 0.22; // looking down 5 meters
    char2.leftShoulder.rotation.set(0.08, 0, 0.2);
    char2.rightShoulder.rotation.set(0.08, 0, -0.2);
    char2.leftHip.rotation.x = -0.1;
    char2.rightHip.rotation.x = 0.1;
    char2.tie.rotation.x = -0.22 - Math.sin(tSec * 6.5) * 0.14;
    if (frame >= KEYFRAMES.c2DialogueStart && frame <= KEYFRAMES.c2DialogueEnd) {
      char2.mouth.scale.y = mouthTalkAmount(
        frame,
        KEYFRAMES.c2DialogueStart,
        KEYFRAMES.c2DialogueEnd
      );
      char2.head.rotation.y = Math.sin(tSec * 2.6) * 0.1;
      const g2 = smooth(KEYFRAMES.c2DialogueStart + 8, KEYFRAMES.c2DialogueStart + 28, frame) *
        (1 - smooth(KEYFRAMES.c2DialogueEnd - 18, KEYFRAMES.c2DialogueEnd, frame));
      char2.rightShoulder.rotation.set(-0.55 * g2, 0, -0.25);
      char2.rightElbow.rotation.x = -0.95 * g2;
    }
  } else if (frame < KEYFRAMES.leapTakeoff) {
    // Anticipation crouch right before jumping off the 5m ledge
    const c = smooth(KEYFRAMES.leapCrouchStart, KEYFRAMES.leapTakeoff, frame);
    char2.root.position.set(0, CHAR2_ROOF_Y, CHAR2_ROOF_Z);
    char2.hips.position.y = lerp(0.94, 0.62, c);
    char2.torso.rotation.x = lerp(0, 0.55, c);
    char2.leftHip.rotation.x = lerp(-0.1, -1.05, c);
    char2.leftKnee.rotation.x = lerp(0, 1.45, c);
    char2.rightHip.rotation.x = lerp(0.1, -0.85, c);
    char2.rightKnee.rotation.x = lerp(0, 1.25, c);
    char2.leftShoulder.rotation.set(lerp(0.08, 0.85, c), 0, 0.35);
    char2.rightShoulder.rotation.set(lerp(0.08, 0.85, c), 0, -0.35);
    char2.head.rotation.x = -0.15;
  } else if (frame < KEYFRAMES.impactFrame) {
    // Mid-air parabolic leap down from y = 5.0 to y = 0.0!
    const u = (frame - KEYFRAMES.leapTakeoff) / (KEYFRAMES.impactFrame - KEYFRAMES.leapTakeoff);
    const z = lerp(CHAR2_ROOF_Z, LANDING_Z, u);
    // Slight upward hop off ledge, then accelerating gravity fall
    const y = CHAR2_ROOF_Y * (1 - easeInQuad(u)) + Math.sin(u * Math.PI) * 1.35 * (1 - u * 0.55);
    char2.root.position.set(0, y, z);

    // Dynamic aerial dive-kick / landing pose
    char2.hips.position.y = 0.86;
    char2.torso.rotation.x = lerp(0.35, 0.68, u);
    char2.leftHip.rotation.x = lerp(-0.95, -0.65, u);
    char2.leftKnee.rotation.x = lerp(1.4, 0.55, u);
    char2.rightHip.rotation.x = lerp(-0.4, 0.25, u);
    char2.rightKnee.rotation.x = lerp(1.1, 0.9, u);
    char2.leftShoulder.rotation.set(-0.9, 0, 0.72);
    char2.rightShoulder.rotation.set(0.65, 0, -0.68);
    char2.head.rotation.x = -0.35;
    // Tie whips upward violently while falling!
    char2.tie.rotation.x = -1.65 - Math.sin(tSec * 22.0) * 0.25;
  } else if (frame < KEYFRAMES.dashStart) {
    // Heavy heroic 3-point landing crater crouch inside billowing dust!
    const landU = smooth(KEYFRAMES.impactFrame, KEYFRAMES.impactFrame + 16, frame);
    char2.root.position.set(0, 0, LANDING_Z);
    char2.hips.position.y = lerp(0.56, 0.48, landU);
    char2.torso.rotation.x = lerp(0.75, 0.58, landU);
    char2.leftHip.rotation.x = -1.25;
    char2.leftKnee.rotation.x = 1.65;
    char2.rightHip.rotation.x = -0.75;
    char2.rightKnee.rotation.x = 1.85;
    // Right fist slams straight down into the cracked asphalt!
    char2.rightShoulder.rotation.set(-1.35, 0, -0.15);
    char2.rightElbow.rotation.x = -0.15;
    char2.leftShoulder.rotation.set(0.75, 0, 0.55);
    char2.leftElbow.rotation.x = -0.5;
    char2.head.rotation.x = -0.45; // fierce glare upward through dust
    char2.leftBrow.rotation.z = 0.32;
    char2.rightBrow.rotation.z = -0.32;
  } else {
    // DASH OUT OF DUST & RIGHT-HAND PUNCH!
    const dashU = clamp01((frame - KEYFRAMES.dashStart) / (KEYFRAMES.parryFrame - KEYFRAMES.dashStart));
    const dashEase = easeOutCubic(Math.min(1, dashU * 1.15));
    const zPos = lerp(LANDING_Z, STRIKE_Z, dashEase);
    const bounce = dashU < 0.92 ? Math.abs(Math.sin(dashU * Math.PI * 3.5)) * 0.14 : 0;
    char2.root.position.set(0, bounce, zPos);

    if (frame < KEYFRAMES.punchWindup) {
      // Aggressive sprint burst out of dust cloud
      const stride = Math.sin((frame - KEYFRAMES.dashStart) * 0.58);
      char2.hips.position.y = 0.84;
      char2.torso.rotation.x = 0.42;
      char2.leftHip.rotation.x = stride * 0.85;
      char2.leftKnee.rotation.x = Math.max(0.2, -stride * 0.9 + 0.35);
      char2.rightHip.rotation.x = -stride * 0.85;
      char2.rightKnee.rotation.x = Math.max(0.2, stride * 0.9 + 0.35);
      char2.leftShoulder.rotation.set(-stride * 0.75, 0, 0.25);
      char2.leftElbow.rotation.x = -1.25;
      char2.rightShoulder.rotation.set(stride * 0.75, 0, -0.25);
      char2.rightElbow.rotation.x = -1.25;
      char2.head.rotation.x = -0.3;
      char2.tie.rotation.x = -1.2 - Math.sin(tSec * 26) * 0.18;
    } else {
      // Full-power RIGHT-HAND STRAIGHT PUNCH -> held on parry lock!
      const windU = smooth(KEYFRAMES.punchWindup, KEYFRAMES.parryFrame - 10, frame);
      const strikeU = smooth(KEYFRAMES.parryFrame - 10, KEYFRAMES.parryFrame, frame);
      const recoilU = smooth(KEYFRAMES.parryFrame, KEYFRAMES.parryFrame + 16, frame);

      char2.hips.position.y = lerp(0.84, 0.86, strikeU);
      // Lunge torso twist: wind back then snap forward for explosive right cross!
      const torsoYaw = lerp(-0.55 * windU, 0.58, strikeU);
      char2.torso.rotation.y = torsoYaw;
      char2.torso.rotation.x = lerp(0.28, 0.34, strikeU);

      // Lunge legs planted wide
      char2.leftHip.rotation.x = -0.58;
      char2.leftKnee.rotation.x = 0.55;
      char2.rightHip.rotation.x = 0.45;
      char2.rightKnee.rotation.x = 0.35;

      // RIGHT ARM: cocked back then full extension straight into Char 1's left forearm parry!
      char2.rightShoulder.rotation.set(
        lerp(0.65 * windU, -1.78 + recoilU * 0.06, strikeU),
        lerp(-0.25 * windU, -0.14, strikeU),
        lerp(-0.42, -0.02, strikeU)
      );
      char2.rightElbow.rotation.x = lerp(-1.35 * windU, -0.05 - recoilU * 0.08, strikeU);

      // Left arm counterweight
      char2.leftShoulder.rotation.set(lerp(-0.9, 0.52, strikeU), 0, 0.42);
      char2.leftElbow.rotation.x = -1.3;

      char2.head.rotation.y = -torsoYaw * 0.65;
      char2.head.rotation.x = -0.12;
      char2.leftBrow.rotation.z = 0.35;
      char2.rightBrow.rotation.z = -0.35;
      char2.mouth.scale.set(1.3, 1.9, 1); // fierce battle shout!
      char2.tie.rotation.x = lerp(-0.8, -0.35, strikeU);
    }
  }

  // =========================================================================
  // GROUND CRATER, SHATTERED ROCK SLABS & FLYING DEBRIS
  // =========================================================================
  const sinceImpact = frame - KEYFRAMES.impactFrame;
  const crackMat = env.crackDecal.material as THREE.MeshBasicMaterial;
  if (sinceImpact < 0) {
    crackMat.opacity = 0;
    env.craterSlabs.forEach((s) => (s.visible = false));
    env.debris.forEach((d) => (d.mesh.visible = false));
    env.impactLight.intensity = 0;
  } else {
    const dt = sinceImpact / FPS;
    crackMat.opacity = smooth(0, 6, sinceImpact) * 0.96;
    const crackScale = lerp(0.35, 1.0, easeOutCubic(sinceImpact / 12));
    env.crackDecal.scale.set(crackScale, crackScale, 1);

    // Raised concrete rim slabs pop up
    const slabPop = easeOutBack(sinceImpact / 10);
    env.craterSlabs.forEach((slab) => {
      slab.visible = true;
      slab.position.y = lerp(-0.14, 0.08, slabPop);
    });

    // Flying rock chunks obey parabolic gravity + ground bounce/settle
    for (const d of env.debris) {
      d.mesh.visible = true;
      const g = 14.5;
      const rawY = d.vy * dt - 0.5 * g * dt * dt;
      const landed = rawY <= 0.07 && dt > 0.12;
      const y = landed ? 0.07 : Math.max(0.07, rawY);
      const tMove = landed ? (2 * d.vy) / g : dt;
      d.mesh.position.set(d.x0 + d.vx * tMove, y, d.z0 + d.vz * tMove);
      if (!landed) {
        d.mesh.rotation.set(d.rx * dt, d.ry * dt, d.rz * dt);
      }
    }

    // Impact warm flash light decays quickly
    env.impactLight.intensity = Math.max(0, 9.0 * Math.exp(-dt * 4.5));
  }

  // =========================================================================
  // VOLUMETRIC DUST CLOUD -> INSTANTLY SCATTERS CLEAR ON PARRY!
  // =========================================================================
  const sinceParry = frame - KEYFRAMES.parryFrame;
  const ringMat = env.dustRing.material as THREE.MeshBasicMaterial;
  if (sinceImpact < 0) {
    for (const p of env.dustPuffs) {
      (p.sprite.material as THREE.SpriteMaterial).opacity = 0;
    }
    ringMat.opacity = 0;
  } else {
    const dt = sinceImpact / FPS;
    // Ground expanding shock ring on landing
    const ringScale = 1.0 + easeOutCubic(dt / 1.4) * 5.8;
    env.dustRing.scale.set(ringScale, ringScale, 1);
    ringMat.opacity = Math.max(0, (1 - smooth(0, 38, sinceImpact)) * 0.62);

    // Parry blast clearance multiplier: 0..1 right over frames 522..552!
    const blastT = sinceParry > 0 ? easeOutCubic(sinceParry / 28) : 0;

    for (const p of env.dustPuffs) {
      const mat = p.sprite.material as THREE.SpriteMaterial;
      const expand = easeOutCubic(Math.min(1, dt / 1.15));
      const blastPush = blastT * (6.5 + (p.seed % 4.0));
      const radius = p.baseRadius * (0.25 + expand * 1.18) + blastPush;
      const swirl = p.angle + dt * 0.22 * (p.seed % 2 > 1 ? 1 : -1);

      const px = Math.cos(swirl) * radius;
      const pz = 0.55 + Math.sin(swirl) * radius * 0.92 + (frame > KEYFRAMES.dashStart ? 0.35 : 0);
      const py = 0.38 + p.heightOffset + p.riseSpeed * Math.min(dt, 2.2) * 0.55 + blastT * 1.4;
      p.sprite.position.set(px, py, pz);

      const scale = p.baseScale * (0.45 + expand * 1.15) * (1 + blastT * 0.55);
      p.sprite.scale.set(scale, scale, 1);

      // Thick opaque shroud after landing, then INSTANT crisp clear on parry shockwave!
      const appear = smooth(0, 9, sinceImpact);
      const slowThin = 1 - smooth(130, 220, sinceImpact) * 0.28;
      const parryClear = sinceParry > 0 ? 1 - smooth(0, 26, sinceParry) : 1;
      mat.opacity = 0.72 * appear * slowThin * parryClear;
    }
  }

  // =========================================================================
  // PARRY SHOCKWAVE RINGS & GOLDEN-WHITE SPARKS
  // =========================================================================
  const contactPos = new THREE.Vector3(-0.06, 1.42, 3.22);
  const sw1Mat = env.shockwaveRing.material as THREE.MeshBasicMaterial;
  const sw2Mat = env.shockwaveRing2.material as THREE.MeshBasicMaterial;
  if (sinceParry < 0) {
    sw1Mat.opacity = 0;
    sw2Mat.opacity = 0;
    env.parryLight.intensity = 0;
    env.sparks.forEach((sp) => (sp.mesh.visible = false));
  } else {
    const dt = sinceParry / FPS;
    env.shockwaveRing.position.copy(contactPos);
    env.shockwaveRing.lookAt(camera.position);
    const s1 = 0.35 + easeOutCubic(dt / 0.55) * 8.5;
    env.shockwaveRing.scale.set(s1, s1, 1);
    sw1Mat.opacity = Math.max(0, 1 - dt / 0.58);

    env.shockwaveRing2.position.copy(contactPos);
    env.shockwaveRing2.rotation.set(Math.PI / 2, 0, 0);
    const s2 = 0.4 + easeOutCubic(dt / 0.65) * 9.5;
    env.shockwaveRing2.scale.set(s2, s2, 1);
    sw2Mat.opacity = Math.max(0, (1 - dt / 0.62) * 0.85);

    env.parryLight.position.copy(contactPos);
    env.parryLight.intensity = Math.max(0, 14.0 * Math.exp(-dt * 7.5));

    // Flying sparks
    for (const sp of env.sparks) {
      if (dt > 0.65) {
        sp.mesh.visible = false;
      } else {
        sp.mesh.visible = true;
        const dist = sp.speed * easeOutCubic(dt / 0.55) * 0.55;
        sp.mesh.position.copy(contactPos).addScaledVector(sp.dir, dist);
        sp.mesh.lookAt(contactPos.clone().addScaledVector(sp.dir, dist + 1));
        (sp.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - dt / 0.55);
      }
    }
  }

  // =========================================================================
  // CINEMATIC CAMERA CHOREOGRAPHY
  // =========================================================================
  const camPos = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  let fov = 45;

  if (frame < KEYFRAMES.c2Cut) {
    // KAMERA 1: Full body of Char 1 -> smooth dramatic close-up to face!
    const u = smooth(0, 118, frame);
    // Slight anticipation drift while staring up at rooftop right as music explodes
    const musicLift = smooth(KEYFRAMES.musicExplosion, KEYFRAMES.c2Cut, frame);
    camPos.set(
      lerp(1.45, 0.36, u) - musicLift * 0.14,
      lerp(1.12, 1.59, u) - musicLift * 0.12,
      lerp(-0.1, 2.52, u)
    );
    camTarget.set(
      0,
      lerp(1.02, 1.56, u) + musicLift * 0.35,
      CHAR1_POS_Z
    );
    fov = lerp(48, 34, u);
  } else if (frame < KEYFRAMES.leapCrouchStart) {
    // KAMERA 2: Tight heroic shot on Char 2 atop the 5-meter building!
    const u = smooth(KEYFRAMES.c2Cut, KEYFRAMES.leapCrouchStart, frame);
    camPos.set(
      lerp(-1.55, -0.82, u),
      CHAR2_ROOF_Y + lerp(1.38, 1.52, u),
      CHAR2_ROOF_Z + lerp(2.85, 1.65, u)
    );
    camTarget.set(0, CHAR2_ROOF_Y + lerp(1.25, 1.48, u), CHAR2_ROOF_Z);
    fov = lerp(42, 36, u);
  } else if (frame < KEYFRAMES.dashStart) {
    // KAMERA 3: Pulls WAY BACK to show the ENTIRE 5m leap down + massive impact & dust!
    const pullU = easeOutCubic((frame - KEYFRAMES.leapCrouchStart) / 48);
    camPos.set(
      lerp(-0.82, 8.8, pullU),
      lerp(CHAR2_ROOF_Y + 1.5, 2.85, pullU),
      lerp(-1.2, 2.4, pullU)
    );
    // Track Char 2 down from rooftop to crater
    const trackY = frame < KEYFRAMES.impactFrame
      ? lerp(CHAR2_ROOF_Y + 0.8, 1.0, easeInQuad((frame - KEYFRAMES.leapTakeoff) / (KEYFRAMES.impactFrame - KEYFRAMES.leapTakeoff)))
      : 1.0;
    const trackZ = frame < KEYFRAMES.impactFrame
      ? lerp(CHAR2_ROOF_Z, LANDING_Z, (frame - KEYFRAMES.leapCrouchStart) / (KEYFRAMES.impactFrame - KEYFRAMES.leapCrouchStart))
      : lerp(LANDING_Z, 1.6, smooth(KEYFRAMES.impactFrame, KEYFRAMES.dashStart, frame));
    camTarget.set(0, Math.max(0.95, trackY), trackZ);
    fov = lerp(38, 52, pullU);
  } else {
    // KAMERA 4 & 5: DRAMATIC 3D ORBIT around punch & parry, then crystal clear hero standoff!
    const orbitU = clamp01((frame - KEYFRAMES.dashStart) / (KEYFRAMES.endFrame - KEYFRAMES.dashStart));
    // Fast sweeping 215-degree orbit peaking right through the parry frame!
    const angle = lerp(0.95, 4.45, easeOutCubic(Math.min(1, orbitU * 1.15)));
    const dist = frame < KEYFRAMES.parryFrame
      ? lerp(4.8, 3.05, smooth(KEYFRAMES.dashStart, KEYFRAMES.parryFrame, frame))
      : lerp(3.05, 4.45, smooth(KEYFRAMES.parryFrame, KEYFRAMES.endFrame - 15, frame));
    const midZ = lerp(2.1, 3.22, smooth(KEYFRAMES.dashStart, KEYFRAMES.parryFrame, frame));
    const height = lerp(1.55, 1.42, smooth(KEYFRAMES.dashStart, KEYFRAMES.parryFrame, frame)) +
      Math.sin(orbitU * Math.PI) * 0.25;

    camPos.set(Math.sin(angle) * dist, height, midZ + Math.cos(angle) * dist);
    camTarget.set(0, 1.24, midZ);
    fov = frame < KEYFRAMES.parryFrame ? 46 : lerp(40, 44, smooth(KEYFRAMES.parryFrame, KEYFRAMES.dustCleared, frame));
  }

  // Decaying high-energy camera shake on 5m crash AND parry clash!
  let shakeAmp = 0;
  if (sinceImpact >= 0 && sinceImpact < 28) {
    shakeAmp += 0.36 * Math.exp(-sinceImpact / 8.5);
  }
  if (sinceParry >= 0 && sinceParry < 22) {
    shakeAmp += 0.28 * Math.exp(-sinceParry / 6.5);
  }
  if (shakeAmp > 0.002) {
    camPos.x += Math.sin(frame * 3.7) * shakeAmp;
    camPos.y += Math.cos(frame * 4.9) * shakeAmp * 0.85;
    camTarget.x += Math.sin(frame * 5.1) * shakeAmp * 0.45;
  }

  camera.position.copy(camPos);
  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.lookAt(camTarget);
}
